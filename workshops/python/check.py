"""Run TechQuest practice functions against local, in-memory cases."""

import argparse
from copy import deepcopy
from pathlib import Path
from pprint import pformat
from runpy import run_path
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent
TASKS = {path.name[:2]: path for path in sorted((ROOT / "tests").glob("[0-9][0-9]_*.py"))}


def identical(left, right):
    """Check exact nested types, including the bool / int distinction."""
    if type(left) is not type(right):
        return False
    if isinstance(left, (tuple, list)):
        return len(left) == len(right) and all(identical(a, b) for a, b in zip(left, right))
    if isinstance(left, dict):
        return left.keys() == right.keys() and all(identical(left[k], right[k]) for k in left)
    return left == right


def run_case(function, args, expected):
    inputs = deepcopy(args)
    try:
        actual = function(*inputs)
    except NotImplementedError:
        return "TODO"
    except Exception as exc:
        if type(exc) is expected:
            actual = expected
        else:
            return f"Expected {pformat(expected)}\nGot {type(exc).__name__} — {exc}"
    else:
        if isinstance(expected, type) or not identical(actual, expected):
            return f"Expected {pformat(expected)}\nGot {pformat(actual)}"
    if not identical(inputs, args):
        return "The function changed its input. Build a new result instead."
    return None


def check(path, folder):
    target = ROOT / folder / path.name
    try:
        suite = run_path(str(path))
        function = run_path(str(target))[suite["function"]]
        cases = suite["cases"]
        if not callable(function) or not cases:
            raise ValueError("Missing function or tests")
    except Exception as exc:
        print(f"FAIL  {target.name}  {type(exc).__name__} — {exc}")
        return 0, 1
    first_problem = None
    passed = 0
    for label, args, expected in cases:
        result = run_case(function, args, expected)
        if result is None:
            passed += 1
        elif first_problem is None:
            first_problem = (label, args, result)
    if first_problem is None:
        print(f"PASS  {path.stem}  {passed}/{len(cases)}")
    else:
        label, args, result = first_problem
        if result == "TODO" and not passed:
            print(f"TODO  {path.stem}  Edit {folder}/{target.name}")
        else:
            print(f"FAIL  {path.stem}  {passed}/{len(cases)}  {label}")
            print(f"Inputs {pformat(args)}\n{result}\n")
    return passed, len(cases)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ids", nargs="*", help="Task numbers, for example 01 03. Default is all.")
    parser.add_argument("--solutions", action="store_true", help="Test reference answers.")
    parser.add_argument("--list", action="store_true", help="Show task names without running code.")
    options = parser.parse_args()
    if not TASKS:
        parser.error("No test files found. Extract the entire workshop folder first.")
    if options.list:
        for path in TASKS.values():
            print(path.stem.replace("_", " "))
        return 0
    keys = [key.zfill(2) for key in options.ids] or TASKS
    unknown = sorted(set(keys) - TASKS.keys())
    if unknown:
        parser.error(f"Unknown task {', '.join(unknown)}. Use --list.")
    folder = "solutions" if options.solutions else "starters"
    total = successes = complete = 0
    for key in dict.fromkeys(keys):
        passed, count = check(TASKS[key], folder)
        successes += passed
        total += count
        complete += passed == count
    print(f"\n{complete}/{len(set(keys))} tasks complete, {successes}/{total} checks passed.")
    return int(successes != total)


if __name__ == "__main__":
    raise SystemExit(main())
