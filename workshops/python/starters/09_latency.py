def summarize(samples):
    """Compare API latency by service without averaging percentiles.

    Each sample is (service, status, latency_ms). Input is valid. status
    is an integer from 100 through 599 and latency_ms a nonnegative integer.
    Count every sample, including failures. Count status 500 through 599
    as errors. Compute p95 from all latencies in each service using nearest
    rank, the 1-based position ceil(95 * n / 100) in sorted order.

    Return {service: (total, errors, p95_ms)}. No samples means {}.
    For the 20 latencies 1 through 20, p95 is 19. For 21 it is 20.
    Hint: (95 * n + 99) // 100 gives the rank without floating point.
    """
    raise NotImplementedError
