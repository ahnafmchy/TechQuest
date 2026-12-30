def incidents(events, cutoff):
    unique = {}
    for event in events:
        event_id, _, minute, _ = event
        if minute > cutoff:
            continue
        if event_id in unique and unique[event_id] != event:
            raise ValueError("Inconsistent event ID")
        unique[event_id] = event

    rows, active = [], {}
    for _, service, minute, state in sorted(unique.values(), key=lambda e: (e[2], e[0])):
        if state == "down" and service not in active:
            active[service] = len(rows)
            rows.append((service, minute, None, cutoff - minute))
        elif state == "up" and service in active:
            index = active.pop(service)
            start = rows[index][1]
            rows[index] = (service, start, minute, minute - start)
    return rows
