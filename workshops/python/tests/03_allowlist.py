function = "support_event"
cases = [
    ("basic", ({"trace_id": "r-1", "status": 200, "cookie": "demo"},), {"trace_id": "r-1", "status": 200}),
    ("bounds", ({"trace_id": "A"*32, "status": 599, "duration_ms": 0},), {"trace_id": "A"*32, "status": 599, "duration_ms": 0}),
    ("non-ascii", ({"trace_id": "ą", "duration_ms": True, "status": 100},), {"status": 100}),
    ("newline", ({"trace_id": "z\n", "status": 600, "duration_ms": 1.5},), {}),
    ("length", ({"trace_id": "B"*33, "status": "200", "duration_ms": -3},), {}),
    ("empty trace", ({"trace_id": "", "duration_ms": 7},), {"duration_ms": 7}),
    ("unknown keys", ({"customer": {"phone": "demo"}, "new": True},), {}),
    ("invalid kinds", ({"trace_id": [], "status": 99},), {}),
]
