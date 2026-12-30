def reconcile(events):
    """Reconcile out-of-order asset status notifications.

    Each event is a tuple (tenant, asset, version, status). tenant, asset
    and status are strings. version is a nonnegative integer that increases
    per asset within a tenant. Return a dictionary keyed by (tenant, asset)
    containing (highest_version, status) pairs. Identical retries have no
    effect. Raise ValueError on two different statuses for the same tenant,
    asset and version, even if that version is already obsolete.

    Example: [("a", "X", 2, "ready"), ("a", "X", 1, "pending")]
    becomes {("a", "X"): (2, "ready")}.
    Hint: use one mapping for version history and one for current state.
    """
    raise NotImplementedError
