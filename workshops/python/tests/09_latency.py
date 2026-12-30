function = "summarize"
cases = [
    ("small", ([("api", 200, 5), ("api", 502, 40)],), {"api": (2, 1, 40)}),
    ("boundary 20", ([("api", 200, i) for i in range(20, 0, -1)],), {"api": (20, 0, 19)}),
    ("boundary 21", ([("api", 500, i) for i in range(1, 22)],), {"api": (21, 21, 20)}),
    ("independent", ([("api", 499, 12), ("job", 599, 0), ("api", 200, 9)],), {"api": (2, 0, 12), "job": (1, 1, 0)}),
    ("duplicates", ([("a", 500, 7)] * 99 + [("a", 200, 901)],), {"a": (100, 99, 7)}),
    ("empty", ([],), {}),
]
