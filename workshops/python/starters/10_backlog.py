def forecast(initial, minutes, window):
    """Forecast the first time a support queue meets a recovery policy.

    initial is the starting backlog. Each minute is a tuple
    (arrivals, worker_capacity, vendor_capacity, healthy). The counts are
    nonnegative integers. Add arrivals, then complete as many jobs as both
    limits allow during the same minute. The backlog cannot become negative.
    healthy is a boolean from a separate error monitor. It does not change
    throughput. Record the end-of-minute backlog in a list.

    Recovery requires window consecutive minutes ending empty and healthy.
    window is a positive integer. Reset the streak on any other minute.
    Return (backlogs, first_recovery_minute). Minutes start at 1. Use None
    if the threshold is never reached. Continue recording after recovery.

    Example: forecast(4, [(1, 3, 9, True), (1, 9, 5, True)], 1)
    returns ([2, 0], 2). Hint: track backlog, streak and first hit separately.
    """
    raise NotImplementedError
