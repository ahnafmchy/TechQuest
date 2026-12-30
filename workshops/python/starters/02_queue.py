def queue(tickets):
    """Order the morning escalation queue.

    Each record is an (ID, priority, age_minutes, status) tuple. IDs are
    unique strings. Only include status "open". Lower integer priority
    comes first. Within a priority put older tickets first. Preserve input
    order for complete ties. Return a list of IDs, leaving tickets unchanged.

    Example: queue([("a", 3, 60, "open"), ("b", 1, 2, "open")])
    returns ["b", "a"].
    Hint: sorted accepts a key function returning a tuple of sort keys.
    """
    raise NotImplementedError
