def summarize(samples):
    times, errors = {}, {}
    for service, status, latency in samples:
        times.setdefault(service, []).append(latency)
        errors[service] = errors.get(service, 0) + int(status >= 500)
    summary = {}
    for service, values in times.items():
        values.sort()
        rank = (95 * len(values) + 99) // 100
        summary[service] = (len(values), errors[service], values[rank - 1])
    return summary
