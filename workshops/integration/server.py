"""Educational subset of MCP 2025-11-25. Local stdin/stdout only."""
import json
import sys

import corpus

VERSION = "2025-11-25"
TOOLS = [
    {
        "name": "get_ticket",
        "description": "Read one synthetic support ticket by numeric ID.",
        "inputSchema": {
            "type": "object", "required": ["id"], "additionalProperties": False,
            "properties": {"id": {"type": "integer", "minimum": 1}},
        },
        "annotations": {"readOnlyHint": True},
    },
    {
        "name": "search_guides",
        "description": "Find runbooks with matching words. Can return zero hits.",
        "inputSchema": {
            "type": "object", "required": ["query", "limit"], "additionalProperties": False,
            "properties": {
                "query": {"type": "string", "minLength": 1, "maxLength": 300},
                "limit": {"type": "integer", "minimum": 1, "maximum": 5},
            },
        },
        "annotations": {"readOnlyHint": True},
    },
]


def problem(rid, code, message):
    return {"jsonrpc": "2.0", "id": rid, "error": {"code": code, "message": message}}


def tool_failure(message):
    return {"isError": True, "content": [{"type": "text", "text": message}]}


def call(name, args):
    """A known tool can report a business failure inside a successful RPC."""
    if name == "get_ticket":
        value = args.get("id")
        # bool is an int subclass in Python. A JSON boolean is not a ticket ID.
        if set(args) != {"id"} or type(value) is not int or value < 1:
            return tool_failure("Provide exactly one positive integer id.")
        if value not in corpus.TICKETS:
            return tool_failure("No fixture for that ticket. Try IDs 101 through 107.")
        payload = {"id": value, "summary": corpus.TICKETS[value]}
    elif name == "search_guides":
        query, limit = args.get("query"), args.get("limit")
        if (set(args) != {"query", "limit"} or not isinstance(query, str)
                or not query.strip() or len(query) > 300
                or type(limit) is not int or not 1 <= limit <= 5):
            return tool_failure("Use a nonblank query of at most 300 characters and limit 1–5.")
        payload = {"hits": corpus.search(query, limit)}
    else:
        raise ValueError("unknown tool")
    return {"isError": False, "structuredContent": payload,
            "content": [{"type": "text", "text": json.dumps(payload, ensure_ascii=False)}]}


class Session:
    def __init__(self):
        self.phase = "new"
        self.seen = set()

    def dispatch(self, frame):
        if (not isinstance(frame, dict) or frame.get("jsonrpc") != "2.0"
                or not isinstance(frame.get("method"), str)):
            return problem(None, -32600, "Invalid request")
        method = frame["method"]
        params = frame.get("params", {})
        if "id" not in frame:
            # Notifications never get a JSON-RPC reply.
            if (method == "notifications/initialized" and self.phase == "negotiated"
                    and isinstance(params, dict)):
                self.phase = "ready"
            return None
        rid = frame["id"]
        if type(rid) not in (str, int):
            return problem(None, -32600, "Use a string or integer request ID")
        if rid in self.seen:
            return problem(rid, -32600, "Request ID already used")
        self.seen.add(rid)
        if not isinstance(params, dict):
            return problem(rid, -32602, "Expected object params")

        if method == "ping":
            result = {}
        elif method == "initialize":
            info = params.get("clientInfo")
            if self.phase != "new":
                return problem(rid, -32600, "Session already initialized")
            if (not isinstance(params.get("protocolVersion"), str)
                    or not isinstance(params.get("capabilities"), dict)
                    or not isinstance(info, dict)
                    or not all(isinstance(info.get(k), str) for k in ("name", "version"))):
                return problem(rid, -32602, "Missing initialization fields")
            self.phase = "negotiated"
            # If a different version was requested we offer our only supported version.
            result = {"protocolVersion": VERSION, "capabilities": {"tools": {}},
                      "serverInfo": {"name": "techquest-desk", "version": "1.0"}}
        elif self.phase != "ready":
            return problem(rid, -32002, "Complete initialization first")
        elif method == "tools/list":
            result = {"tools": TOOLS}
        elif method == "tools/call":
            name, args = params.get("name"), params.get("arguments", {})
            if name not in {tool["name"] for tool in TOOLS} or not isinstance(args, dict):
                return problem(rid, -32602, "Unknown tool or invalid call shape")
            result = call(name, args)
        else:
            return problem(rid, -32601, "Method not found")
        return {"jsonrpc": "2.0", "id": rid, "result": result}


def reject_non_json(value):
    raise ValueError(value)


def main():
    session = Session()
    for line in sys.stdin.buffer:
        try:
            frame = json.loads(line.decode("utf-8"), parse_constant=reject_non_json)
        except (UnicodeError, ValueError, RecursionError):
            reply = problem(None, -32700, "Parse error")
        else:
            reply = session.dispatch(frame)
        if reply is not None:
            # JSON's ASCII escapes are valid UTF-8 and preserve non-ASCII values.
            wire = json.dumps(reply, separators=(",", ":"), allow_nan=False)
            sys.stdout.buffer.write(wire.encode("utf-8") + b"\n")
            sys.stdout.buffer.flush()


if __name__ == "__main__":
    main()
