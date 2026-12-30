from datetime import datetime, timedelta, timezone


def timeline(events):
    """Reconstruct the incident timeline from multiple sites.

    Input records are (event_id, timestamp, drift_seconds) tuples. Each
    timestamp is a valid YYYY-MM-DDTHH:MM:SS string with Z, a signed HH:MM
    offset or no offset. Reject a missing offset with ValueError. A positive
    drift means the clock is fast. Convert to UTC, subtract the integer
    drift and sort by corrected instant, preserving input order for ties.
    Return a list of (event_id, UTC_text) with UTC_text ending in Z.

    Example: 2026-05-03T11:00:05+02:00 with drift 5 becomes
    2026-05-03T09:00:00Z.
    Hint: for Python 3.10, replace Z with +00:00 before fromisoformat.
    """
    raise NotImplementedError
