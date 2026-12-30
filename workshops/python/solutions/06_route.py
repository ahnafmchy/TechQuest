import ipaddress


def next_hop(address, routes):
    target = ipaddress.IPv4Address(address)
    best_key = interface = None
    for cidr, metric, name in routes:
        network = ipaddress.IPv4Network(cidr)
        key = (-network.prefixlen, metric)
        if target in network and (best_key is None or key < best_key):
            best_key, interface = key, name
    return interface
