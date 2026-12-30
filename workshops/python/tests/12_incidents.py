function = "incidents"
cases = [
    ("out of order", ([("b","web",4,"up"), ("a","web",1,"down"), ("c","db",3,"down")], 7), [("web",1,4,3), ("db",3,None,4)]),
    ("retry", ([("a","x",1,"down"), ("b","x",3,"up"), ("a","x",1,"down")], 4), [("x",1,3,2)]),
    ("old and repeated", ([("a","x",0,"up"), ("b","x",1,"down"), ("c","x",2,"down"), ("d","x",4,"up"), ("e","x",7,"up")], 10), [("x",1,4,3)]),
    ("reopen", ([("a","x",1,"down"), ("b","x",2,"up"), ("c","x",4,"down")], 7), [("x",1,2,1), ("x",4,None,3)]),
    ("tie", ([("b","x",5,"up"), ("a","x",5,"down")], 5), [("x",5,5,0)]),
    ("nested", ([("d","z",9,"up"), ("a","z",1,"down"), ("b","a",1,"down"), ("c","a",3,"up")], 9), [("z",1,9,8), ("a",1,3,2)]),
    ("ignore future", ([("a","x",1,"down"), ("a","y",9,"up"), ("b","x",8,"up")], 1), [("x",1,None,0)]),
    ("conflict", ([("a","x",2,"up"), ("a","x",1,"down")], 3), ValueError),
    ("empty", ([], 0), []),
]
