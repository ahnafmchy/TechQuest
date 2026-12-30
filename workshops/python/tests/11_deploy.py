function = "waves"
cases = [
    ("parallel", ({"web": ["db"], "db": [], "job": ["db"], "dns": []},), [["db", "dns"], ["job", "web"]]),
    ("diamond", ({"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []},), [["d"], ["b", "c"], ["a"]]),
    ("repeated", ({"b": ["a", "a"], "a": []},), [["a"], ["b"]]),
    ("missing", ({"api": ["db"]},), ValueError),
    ("self cycle", ({"a": ["a"]},), ValueError),
    ("disconnected cycle", ({"a": [], "b": ["c"], "c": ["b"]},), ValueError),
    ("long chain", ({str(i): [str(i-1)] if i else [] for i in range(35)},), [[str(i)] for i in range(35)]),
    ("empty", ({},), []),
]
