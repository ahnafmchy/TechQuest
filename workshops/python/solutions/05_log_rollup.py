import json


def failures(text):
    counts, bad = {}, []
    for number, line in enumerate(text.splitlines(), 1):
        if not line.strip():
            continue
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            bad.append(number)
            continue
        if not isinstance(event, dict):
            bad.append(number)
            continue
        name, status = event.get("service"), event.get("status")
        if not (isinstance(name, str) and name.strip()
                and type(status) is int and 100 <= status <= 599):
            bad.append(number)
            continue
        if status >= 500:
            name = name.strip()
            counts[name] = counts.get(name, 0) + 1
    return counts, bad
