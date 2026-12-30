def forecast(initial, minutes, window):
    pending, streak = initial, 0
    history, recovered = [], None
    for index, (arrivals, workers, vendor, healthy) in enumerate(minutes, 1):
        pending = max(0, pending + arrivals - min(workers, vendor))
        history.append(pending)
        streak = streak + 1 if healthy and pending == 0 else 0
        if recovered is None and streak == window:
            recovered = index
    return history, recovered
