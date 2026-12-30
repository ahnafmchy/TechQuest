"""A local-only, sequential MCP client and a tiny retrieval benchmark."""
import argparse
import json
from pathlib import Path
from queue import Queue, Empty
import subprocess
import sys
from threading import Thread

VERSION = "2025-11-25"
SERVER = Path(__file__).resolve().with_name("server.py")

# Judgment labels stay on the client. The search implementation never reads them.
GOLD = {
    101: {"K1", "K6"}, 102: {"K2"}, 103: {"K3", "K7"}, 104: {"K4"},
    105: {"K5"}, 106: {"K3", "K7"}, 107: set(),
}


class DeskClient:
    def __init__(self, trace=False):
        self.trace = trace
        self.seq = 0
        self.replies = Queue()

    def __enter__(self):
        self.child = subprocess.Popen(
            [sys.executable, "-B", str(SERVER)], stdin=subprocess.PIPE,
            stdout=subprocess.PIPE, text=True, encoding="utf-8",
        )
        # A reader thread also works on Windows where select() cannot watch a pipe.
        self.reader = Thread(target=self._read, daemon=True)
        self.reader.start()
        return self

    def _read(self):
        try:
            for line in self.child.stdout:
                self.replies.put(line)
        finally:
            self.replies.put(None)

    def __exit__(self, *_):
        try:
            self.child.stdin.close()  # EOF is our normal shutdown.
        except BrokenPipeError:
            pass
        try:
            self.child.wait(timeout=2)
        except subprocess.TimeoutExpired:
            self.child.kill()
            self.child.wait()
        self.reader.join(timeout=2)
        self.child.stdout.close()

    def send(self, frame):
        line = json.dumps(frame, separators=(",", ":"))
        if self.trace:
            print("client >", line, file=sys.stderr)
        self.child.stdin.write(line + "\n")
        self.child.stdin.flush()

    def request(self, method, params):
        self.seq += 1
        self.send({"jsonrpc": "2.0", "id": self.seq, "method": method, "params": params})
        try:
            line = self.replies.get(timeout=5)
        except Empty as exc:
            raise RuntimeError(f"{method} timed out") from exc
        if line is None:
            raise RuntimeError("Server closed its output")
        if self.trace:
            print("server >", line.rstrip(), file=sys.stderr)
        reply = json.loads(line)
        if reply.get("jsonrpc") != "2.0" or type(reply.get("id")) is not int or reply["id"] != self.seq:
            raise RuntimeError("Unexpected response envelope or ID")
        if "error" in reply:
            raise RuntimeError(f"Protocol error {reply['error']['code']}: {reply['error']['message']}")
        return reply["result"]

    def connect(self):
        hello = self.request("initialize", {
            "protocolVersion": VERSION, "capabilities": {},
            "clientInfo": {"name": "techquest-client", "version": "1.0"},
        })
        if hello["protocolVersion"] != VERSION or "tools" not in hello["capabilities"]:
            raise RuntimeError("Incompatible server")
        self.send({"jsonrpc": "2.0", "method": "notifications/initialized"})
        tools = self.request("tools/list", {})["tools"]
        self.catalog = {tool["name"]: tool for tool in tools}
        if not {"get_ticket", "search_guides"} <= self.catalog.keys():
            raise RuntimeError("Missing required tools")
        return self.catalog

    def call(self, name, **args):
        if name not in self.catalog or name not in {"get_ticket", "search_guides"}:
            raise RuntimeError("Tool not approved for this client")
        result = self.request("tools/call", {"name": name, "arguments": args})
        if result.get("isError"):
            raise ValueError(f"Tool error: {result['content'][0]['text']}")
        return result["structuredContent"]

    def retrieve(self, query, limit):
        return self.call("search_guides", query=query, limit=limit)["hits"]


def evaluate(desk, limit):
    """Compute query-level scores. Missing ranks count as misses for precision."""
    precision, recall, top_one, abstain = [], [], [], []
    print(f"Retrieval report at k={limit}")
    print("Case   Expected    Returned          Result")
    for ticket_id, relevant in GOLD.items():
        summary = desk.call("get_ticket", id=ticket_id)["summary"]
        found = [doc["id"] for doc in desk.retrieve(summary, limit)]
        if relevant:
            hits = len(set(found) & relevant)
            precision.append(hits / limit)
            recall.append(hits / len(relevant))
            top_one.append(bool(found) and found[0] in relevant)
            outcome = f"{hits}/{len(relevant)} relevant found"
        else:
            abstain.append(not found)
            outcome = "correct abstention" if not found else "false match"
        print(f"{ticket_id:<7}{','.join(sorted(relevant)) or '-':<12}"
              f"{','.join(found) or '-':<18}{outcome}")
    groups = {"Precision": precision, "Recall": recall, "Top-1 hit rate": top_one,
              "No-answer accuracy": abstain}
    result = {label: sum(values) / len(values) for label, values in groups.items() if values}
    for label, score in result.items():
        print(f"{label}: {score:.1%}  (n={len(groups[label])})")
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--ticket", type=int, default=101)
    group.add_argument("--query", help="Search with your own synthetic question")
    group.add_argument("--evaluate", action="store_true")
    parser.add_argument("--limit", type=int, choices=range(1, 6), default=2)
    parser.add_argument("--trace", action="store_true", help="Print raw protocol messages to stderr")
    args = parser.parse_args()
    try:
        with DeskClient(args.trace) as desk:
            catalog = desk.connect()
            print("Connected via stdio. Available tools:", ", ".join(catalog))
            if args.evaluate:
                evaluate(desk, args.limit)
                return
            query = args.query
            if query is None:
                ticket = desk.call("get_ticket", id=args.ticket)
                query = ticket["summary"]
                print(f"Ticket {ticket['id']}")
            print(query)
            hits = desk.retrieve(query, args.limit)
            if not hits:
                print("No matching guide. Ask for more context or escalate.")
            for hit in hits:
                print(f"\n[{hit['id']}] {hit['title']}  (score {hit['score']})")
                print("Matched words:", ", ".join(hit["matches"]))
                print(hit["excerpt"])
    except (ValueError, RuntimeError, OSError) as exc:
        parser.exit(1, f"{exc}\n")


if __name__ == "__main__":
    main()
