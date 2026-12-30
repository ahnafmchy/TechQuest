import csv
import io


def inventory(text):
    """Import a small inventory CSV from a string.

    The first row contains the exact columns id, owner, site in any order,
    with no spaces around header names. Data rows always have three strings.
    Use CSV quoting rules, trim surrounding whitespace on each field, keep
    IDs as strings and preserve their case. Raise ValueError if any cleaned
    field is empty or if two IDs are identical after trimming. Return an
    ID-to-(owner, site) dictionary. A header alone gives an empty result.

    Example: a data row 004,"Lee, Ana",Boston adds
    {"004": ("Lee, Ana", "Boston")}.
    Hint: wrap text with io.StringIO and feed it to csv.DictReader.
    """
    raise NotImplementedError
