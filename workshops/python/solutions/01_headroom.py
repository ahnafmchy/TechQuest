def shortfall(free, job, reserve):
    for value in (free, job, reserve):
        if type(value) is not int or value < 0:
            raise ValueError("Use nonnegative integer MiB")
    return max(0, job + reserve - free)
