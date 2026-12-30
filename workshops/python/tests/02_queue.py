function = "queue"
cases = [
    ("impact first", ([("a", 3, 60, "open"), ("b", 1, 2, "open")],), ["b", "a"]),
    ("oldest first", ([("a", 2, 5, "open"), ("b", 2, 30, "open")],), ["b", "a"]),
    ("exact ties", ([("z", 2, 30, "open"), ("a", 2, 30, "open")],), ["z", "a"]),
    ("paused", ([("a", 1, 5, "paused"), ("b", 2, 4, "open")],), ["b"]),
    ("closed", ([("q", 1, 3, "closed")],), []),
    ("empty", ([],), []),
]
