import json


def failures(text):
    """Summarize server errors from a multiline JSON log.

    Each nonblank line should contain one JSON object. Its service must be
    a string that is nonempty after trimming, and status must be an integer
    100 through 599. Ignore extra keys. Count only status 500 through 599,
    grouped by trimmed, case-sensitive service. Omit zero counts. Record
    malformed JSON or invalid records by 1-based line number. Blank lines
    count toward line numbers but are otherwise ignored.

    Return (counts, bad_lines). One valid 502 from "api" followed by an
    invalid line should produce ({"api": 1}, [2]).
    Hint: enumerate(text.splitlines(), 1) and catch json.JSONDecodeError.
    """
    raise NotImplementedError
