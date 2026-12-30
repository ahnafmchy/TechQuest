def shortfall(free, job, reserve):
    """Estimate how much more space a Mac needs before an export.

    Use integer MiB. Keep reserve MiB available after the job finishes.
    Return the additional MiB required, or zero if there is enough space.
    Reject negative values, booleans and non-integers with ValueError.

    Example: shortfall(6, 20, 4) returns 18.
    Hint: max(a, b) chooses the larger value. bool is a subclass of int.
    """
    raise NotImplementedError
