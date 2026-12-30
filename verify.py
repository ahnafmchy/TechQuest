"""Rebuild and verify a source checkout with Python 3.10+ and Node 18+."""
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def run(*args):
    print("+", *args, flush=True)
    subprocess.run(args, check=True, cwd=ROOT)


def verify():
    node = shutil.which("node")
    if not node:
        raise SystemExit("Install Node.js 18+ to run the JavaScript tests.")
    python = sys.executable
    run(python, "-B", "build.py")
    if (ROOT / "dist/index.html").read_bytes() != (ROOT / "docs/index.html").read_bytes() or not (ROOT / "docs/.nojekyll").is_file():
        raise SystemExit("Pages files differ from the local app or .nojekyll is missing.")
    run(node, "tests/test.cjs")
    run(node, "tests/flow.cjs")
    for test in (
        ["tests/test_launcher.py"],
        ["workshops/files/files_lab.py", "--test"],
        ["workshops/sql_lab.py", "--test"],
        ["workshops/python/check.py", "--solutions"],
        ["-m", "unittest", "discover", "-s", "workshops/integration"],
    ):
        run(python, "-B", *test)

    for name in ("README.md", "HANDBOOK.md", "PUBLISHING.md", "AUTHORING.md", "RELEASE.md"):
        doc = (ROOT / name).read_text(encoding="utf-8")
        for path in re.findall(r'(?:\]\(|src=")([^"\)\s]+)', doc):
            if path.startswith(("https:", "http:", "#")):
                continue
            if not (ROOT / path.split("#")[0]).is_file():
                raise SystemExit(f"Broken file reference in {name}: {path}")
    print("All release checks passed.")


if __name__ == "__main__":
    verify()
