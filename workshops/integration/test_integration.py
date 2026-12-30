import contextlib
from io import StringIO
import json
import subprocess
import sys
import unittest

import client
import corpus
import server


def rpc(number, method, **params):
    return {"jsonrpc": "2.0", "id": number, "method": method, "params": params}


def init():
    return rpc(1, "initialize", protocolVersion="older-client", capabilities={},
               clientInfo={"name": "tester", "version": "1"})


READY = {"jsonrpc": "2.0", "method": "notifications/initialized"}


class SessionTests(unittest.TestCase):
    def setUp(self):
        self.s = server.Session()

    def test_negotiation_order(self):
        self.assertIn("error", self.s.dispatch(rpc(0, "tools/list")))
        hello = self.s.dispatch(init())["result"]
        self.assertEqual(hello["protocolVersion"], "2025-11-25")
        self.assertIn("tools", hello["capabilities"])
        self.assertIn("error", self.s.dispatch(rpc(2, "tools/list")))
        self.assertIsNone(self.s.dispatch(READY))
        self.assertEqual(len(self.s.dispatch(rpc(3, "tools/list"))["result"]["tools"]), 2)

    def test_ping_and_unique_ids(self):
        first = self.s.dispatch(rpc("p", "ping"))
        self.assertEqual(first, {"jsonrpc": "2.0", "id": "p", "result": {}})
        for bad in ("p", True, None, 3.5):
            self.assertIn("error", self.s.dispatch(rpc(bad, "ping")))

    def test_known_and_unknown_tools(self):
        self.s.dispatch(init())
        self.s.dispatch(READY)
        unknown = self.s.dispatch(rpc(2, "tools/call", name="missing", arguments={}))
        self.assertEqual(unknown["error"]["code"], -32602)
        missing = self.s.dispatch(rpc(3, "tools/call", name="get_ticket", arguments={"id": 999}))
        self.assertTrue(missing["result"]["isError"])
        self.assertNotIn("structuredContent", missing["result"])

    def test_ticket_types(self):
        for value in (True, False, "101", 101.7, 0, None, [-1]):
            self.assertTrue(server.call("get_ticket", {"id": value})["isError"])
        self.assertTrue(server.call("get_ticket", {"id": 101, "extra": True})["isError"])

    def test_search_types_and_limits(self):
        for invalid in (0, -2, True, 6, "2", 1.1):
            self.assertTrue(server.call("search_guides", {"query": "dns", "limit": invalid})["isError"])
        for invalid in ("", "   ", "x" * 301, [], False):
            self.assertTrue(server.call("search_guides", {"query": invalid, "limit": 2})["isError"])

    def test_structured_and_text_agree(self):
        result = server.call("search_guides", {"query": "VPN\nDNS", "limit": 2})
        self.assertEqual(result["structuredContent"], json.loads(result["content"][0]["text"]))


class WireTests(unittest.TestCase):
    def test_real_server_framing_and_recovery(self):
        frames = [init(), READY, rpc(2, "tools/list"),
                  rpc("note", "tools/call", name="search_guides",
                      arguments={"query": "VPN\nDNS café", "limit": 1})]
        lines = ["{broken"] + [json.dumps(frame, ensure_ascii=False) for frame in frames]
        child = subprocess.run([sys.executable, "-B", str(client.SERVER)],
                               input="\n".join(lines) + "\n", encoding="utf-8",
                               capture_output=True, timeout=5, check=True)
        replies = [json.loads(line) for line in child.stdout.splitlines()]
        self.assertEqual([r["id"] for r in replies], [None, 1, 2, "note"])
        self.assertEqual(replies[0]["error"]["code"], -32700)
        self.assertEqual(replies[-1]["result"]["structuredContent"]["hits"][0]["id"], "K1")

    def test_real_round_trip_and_shutdown(self):
        with client.DeskClient() as desk:
            desk.connect()
            query = desk.call("get_ticket", id=102)["summary"]
            self.assertEqual(desk.retrieve(query, 1)[0]["id"], "K2")
            self.assertEqual(desk.retrieve("zyxwvu", 3), [])
            with self.assertRaisesRegex(ValueError, "Tool error"):
                desk.call("get_ticket", id=999)
            with self.assertRaisesRegex(RuntimeError, "Protocol error"):
                desk.request("tools/call", {"name": "missing"})
        self.assertEqual(desk.child.returncode, 0)

    def test_retrieval_floor(self):
        with client.DeskClient() as desk, contextlib.redirect_stdout(StringIO()):
            desk.connect()
            result = client.evaluate(desk, 2)
        self.assertGreaterEqual(result["Recall"], 5 / 6)
        self.assertGreaterEqual(result["Precision"], 7 / 12)
        self.assertEqual(result["No-answer accuracy"], 1)

    def test_gold_references_and_ranking(self):
        self.assertEqual(set(corpus.TICKETS), set(client.GOLD))
        for ticket, relevant in client.GOLD.items():
            self.assertTrue(relevant <= corpus.GUIDES.keys())
            items = corpus.search(corpus.TICKETS[ticket], 5)
            self.assertEqual(len(items), len({hit["id"] for hit in items}))
            self.assertEqual(items, sorted(items, key=lambda hit: (-hit["score"], hit["id"])))


if __name__ == "__main__":
    unittest.main()
