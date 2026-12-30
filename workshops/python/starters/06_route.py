import ipaddress


def next_hop(address, routes):
    """Choose the interface for a destination in a lab VPN.

    address is a valid IPv4 string. Each route is a tuple of (canonical
    IPv4 CIDR, integer metric, interface name). Only routes containing the
    destination qualify. Prefer longer prefixes first, then lower metrics.
    Keep the first input entry for complete ties. Return the interface
    name or None if no route matches. Do not modify the table.

    Example: next_hop("10.4.5.6", [("0.0.0.0/0", 1, "wifi"),
    ("10.0.0.0/8", 50, "vpn")]) returns "vpn".
    Hint: IPv4Network exposes prefixlen and supports "address in network"
    when the address is an IPv4Address instance.
    """
    raise NotImplementedError
