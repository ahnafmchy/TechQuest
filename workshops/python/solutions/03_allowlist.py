def support_event(event):
    result = {}
    trace = event.get("trace_id")
    if (isinstance(trace, str) and 1 <= len(trace) <= 32 and trace.isascii()
            and all(ch.isalnum() or ch == "-" for ch in trace)):
        result["trace_id"] = trace
    status = event.get("status")
    if type(status) is int and 100 <= status <= 599:
        result["status"] = status
    elapsed = event.get("duration_ms")
    if type(elapsed) is int and elapsed >= 0:
        result["duration_ms"] = elapsed
    return result
