function = "shortfall"
cases = [
    ("shortfall", (6, 20, 4), 18),
    ("enough", (1000, 50, 400), 0),
    ("boundary", (12, 8, 4), 0),
    ("empty", (0, 0, 0), 0),
    ("negative", (2, 3, -1), ValueError),
    ("bool", (True, 1, 1), ValueError),
    ("float", (1, 2.0, 3), ValueError),
    ("large values", (10**20, 10**20, 1), 1),
]
