function = "inventory"
cases = [
    ("quoted owner", ('id,owner,site\n004,"Lee, Ana",Boston\n',), {"004": ("Lee, Ana", "Boston")}),
    ("column order", ("site,id,owner\r\n NY , k , Ben \r\n",), {"k": ("Ben", "NY")}),
    ("distinct IDs", ("id,owner,site\na,N,X\nA,J,Y",), {"a": ("N", "X"), "A": ("J", "Y")}),
    ("blank owner", ("id,owner,site\n7,  ,Tokyo",), ValueError),
    ("blank ID", ("id,site,owner\n,NY,A",), ValueError),
    ("duplicate", ("id,owner,site\n5,A,X\n 5 ,B,Y",), ValueError),
    ("header only", ("id,owner,site\n",), {}),
]
