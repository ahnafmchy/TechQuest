def waves(dependencies):
    """Plan the earliest parallel wave for every service.

    dependencies maps service names to lists of required service names.
    A wave contains every remaining service whose dependencies all completed
    in PREVIOUS waves. Return a list of waves, each a sorted list of names.
    A repeated dependency counts once. Reject an unknown dependency or any
    cycle with ValueError, including a self-reference and a cycle unrelated
    to the services that have already completed. Leave the input alone.

    Example: {"web": ["db"], "db": [], "job": ["db"], "dns": []}
    becomes [["db", "dns"], ["job", "web"]].
    Hint: map each prerequisite to its dependents. Track unmet counts
    and delay newly ready services until the entire current wave completes.
    """
    raise NotImplementedError
