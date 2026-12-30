function = "failures"
cases = [
    ("simple", ('{"service":"api","status":502}\ninvalid',), ({"api": 1}, [2])),
    ("skip blank", ('\n  \n{"status":500}\n',), ({}, [3])),
    ("mixed", ('{"service":"a","status":500}\n{"service":" b ","status":599}\n{"service":"a","status":502}\n{"service":"c","status":499}',), ({"a": 2, "b": 1}, [])),
    ("wrong shape", ('null\n42\n[]\n{}\n{"service":5,"status":501}',), ({}, [1, 2, 3, 4, 5])),
    ("wrong types", ('{"service":"x","status":"503"}\n{"service":"a","status":500.0}\n{"service":" ","status":502}',), ({}, [1, 2, 3])),
    ("range", ('{"service":"x","status":600}\n{"service":"x","status":100}\n{"service":"x","status":99}',), ({}, [1, 3])),
    ("empty", ("",), ({}, [])),
]
