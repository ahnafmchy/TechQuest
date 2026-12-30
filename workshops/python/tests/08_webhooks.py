function = "reconcile"
cases = [
    ("stale", ([("a", "X", 2, "ready"), ("a", "X", 1, "pending")],), {("a", "X"): (2, "ready")}),
    ("retry", ([("a", "X", 0, "new")] * 4,), {("a", "X"): (0, "new")}),
    ("advance", ([("a", "X", 1, "old"), ("a", "X", 4, "active")],), {("a", "X"): (4, "active")}),
    ("tenant isolation", ([("a", "X", 1, "on"), ("b", "X", 1, "off")],), {("a", "X"): (1, "on"), ("b", "X"): (1, "off")}),
    ("asset isolation", ([("a", "X", 1, "on"), ("a", "Y", 1, "off")],), {("a", "X"): (1, "on"), ("a", "Y"): (1, "off")}),
    ("conflict", ([("a", "X", 1, "on"), ("a", "X", 1, "off")],), ValueError),
    ("old conflict", ([("a", "X", 1, "on"), ("a", "X", 3, "hold"), ("a", "X", 1, "off")],), ValueError),
    ("empty", ([],), {}),
]
