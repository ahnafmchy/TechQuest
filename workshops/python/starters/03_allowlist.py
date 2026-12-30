def support_event(event):
    """Build a safe diagnostic projection from one synthetic request.

    Return a new dictionary. Include trace_id only if it is a string of
    1 to 32 ASCII letters, digits or hyphens. Include status only if it is
    an integer 100 through 599. Include duration_ms only if it is a
    nonnegative integer. Booleans are invalid. Skip invalid or unknown
    fields, even when other fields are valid. Do not mutate the source.

    Example: {"trace_id": "r-1", "status": 200, "cookie": "demo"}
    becomes {"trace_id": "r-1", "status": 200}.
    Hint: str.isascii() and str.isalnum() check different properties.
    """
    raise NotImplementedError
