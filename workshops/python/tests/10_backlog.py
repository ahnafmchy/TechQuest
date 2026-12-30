function = "forecast"
cases = [
    ("example", (4, [(1, 3, 9, True), (1, 9, 5, True)], 1), ([2, 0], 2)),
    ("vendor cap", (20, [(5, 99, 10, True)] * 5, 2), ([15, 10, 5, 0, 0], 5)),
    ("health reset", (0, [(1, 4, 4, True), (4, 4, 4, False), (1, 2, 3, True), (0, 1, 2, True)], 2), ([0, 0, 0, 0], 4)),
    ("queue reset", (0, [(0, 2, 3, True), (4, 1, 9, True), (0, 3, 3, True)], 2), ([0, 3, 0], None)),
    ("first only", (0, [(0, 3, 5, True)] * 3 + [(9, 0, 0, False)], 2), ([0, 0, 0, 9], 2)),
    ("unhealthy still works", (10, [(0, 5, 6, False)] * 2, 1), ([5, 0], None)),
    ("empty", (0, [], 1), ([], None)),
]
