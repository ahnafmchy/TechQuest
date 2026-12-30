# TechQuest • Python field lab

Write and run real Python against fictional service data. All 12 tasks work offline with Python 3.10 or later and the standard library. You can keep your solutions in the starter files. These exercises are separate from the academy’s browser progress.

## Start on your Mac

Open Terminal. Type `cd ` with a trailing space, drag this **python** folder into Terminal and press Return. Check the interpreter, then list the exercises.

```sh
python3 --version
python3 -B check.py --list
```

1. Open `starters/01_headroom.py` in a code editor. Each file has its own ticket, rules, worked example and hint.
2. Replace `raise NotImplementedError` with your code. Keep the function name and parameters. Save the file.
3. Run the matching test group. A new starter displays TODO until you implement it.

```sh
python3 -B check.py 01
```

4. Follow the first failure. Compare its inputs, expected result and actual result. Repeat until every check passes. Add a boundary case to the matching file under `tests/` before looking at the example.
5. Compare your work to `solutions/01_headroom.py`. Explain what each implementation trades off in clarity, time and memory.

On Windows use `py -3 -B check.py 01` from this folder. On Linux use the Mac commands. If the version check fails, a Python 3.10+ interpreter is required only for this workshop.

## Route through the lab

| Task | Support problem | Python practice |
| --- | --- | --- |
| 01 | Estimate storage shortfall | Integers and validation |
| 02 | Order an escalation queue | Filtering and stable sort |
| 03 | Keep sensitive data out of a support stream | Allowlisting and types |
| 04 | Load quoted inventory records | CSV and duplicate handling |
| 05 | Count server failures in mixed logs | JSON, validation and grouping |
| 06 | Select a VPN route | IPv4 prefixes and tie-breaking |
| 07 | Align timestamps from different sites | UTC and offsets |
| 08 | Reconcile duplicate webhooks | Versions and conflicts |
| 09 | Compare request latency by service | Percentiles and counters |
| 10 | Predict backlog recovery | Rate limits and state |
| 11 | Plan safe deployment waves | Dependency graphs |
| 12 | Rebuild incident windows from event history | Deduplication, state machines and evidence |

The early tasks assume basic familiarity with Python expressions, functions and collections. The final exercises combine several earlier techniques. Each file stands on its own, so you can jump directly to a challenge.

## More ways to practice

```sh
python3 -B check.py 04 05
python3 -B check.py
python3 -B check.py --solutions 12
python3 -B check.py --solutions
```

These commands check a pair of starters, all starters, one reference answer and every reference answer respectively. The runner exits successfully only if the selected implementations pass. A failed check prints the first concrete mismatch for each task. Reuse that input in a separate Python shell to inspect the intermediate values.

Tests are readable Python data. Each case is a three-element tuple of a label, positional arguments and the expected result or exception class. For a single argument remember the comma in `(argument,)`. Match exact result types and keep all inputs unchanged.

All included inputs and tests run in memory. The runner does not install packages, fetch data, save scores or modify your files. The `-B` flag prevents Python bytecode caches. Your code runs as ordinary Python with your account’s permissions. Use only the synthetic data, keep your functions free of external effects and review modifications before running them. Leave credential files, real customer logs and network services out of the exercises.
