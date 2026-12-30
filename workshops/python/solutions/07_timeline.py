from datetime import datetime, timedelta, timezone


def timeline(events):
    corrected = []
    for event_id, timestamp, drift in events:
        source = datetime.fromisoformat(timestamp.replace("Z", "+00:00"))
        if source.tzinfo is None:
            raise ValueError("Timestamp has no time zone")
        instant = source.astimezone(timezone.utc) - timedelta(seconds=drift)
        corrected.append((event_id, instant.isoformat().replace("+00:00", "Z")))
    return sorted(corrected, key=lambda pair: pair[1])
