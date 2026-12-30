def incidents(events, cutoff):
    """Rebuild an incident ledger from retrying monitors.

    Each input tuple is (event_id, service, minute, state). IDs and service
    names are strings. Minutes and cutoff are nonnegative integers. States
    are "down" or "up". The feed is unordered. Ignore records after cutoff
    before any other work. Deduplicate identical event IDs. If one ID has
    two different in-scope records, raise ValueError. Order remaining events
    by minute and then event_id in ascending string order for ties.

    Every service starts up. Only the first down while up opens an incident.
    Only the first up while down closes it. Repeated states have no effect.
    For each incident return (service, start, end, duration), with end None
    for an open incident. Duration is end minus start, using cutoff for an
    open interval. Keep zero-minute incidents. Return all rows as a list
    in the order their incidents OPENED, including unresolved ones.

    Example: incidents([("b","web",4,"up"), ("a","web",1,"down"),
    ("c","db",3,"down")], 7) gives [("web",1,4,3), ("db",3,None,4)].
    Hint: keep an index into your output list for each open service.
    When it recovers, replace that row without changing the overall order.
    """
    raise NotImplementedError
