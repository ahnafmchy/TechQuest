#!/usr/bin/env python3
"""Local, standard-library file practice for TechQuest. Python 3.10+."""

import argparse
import codecs
import json
import os
from pathlib import Path
import stat
import sys
import tempfile
import unittest


# Snapshots of the practice files and work orders from src/shell.js and src/desktop.js.
START = {
    "Documents/notes.txt": "Team handoff\nCheck the queue before restarting workers.\nRecord the result.\n",
    "Downloads/assets.csv": "host,team\nnode-01,support\nnode-02,platform\n",
    "Projects/status.json": "{\"service\":\"desk\",\"state\":\"healthy\"}\n",
    "logs/app.log": "08:00 INFO api ready\n08:02 ERROR queue full\n08:03 INFO retry pending\n08:04 ERROR db timeout\n08:05 WARN connection reset\n08:06 ERROR db timeout\n",
    "logs/access.log": "GET / 200\nPOST /orders 503\nGET /health 200\nPOST /orders 503\n",
    "config/service.conf": "port=8000\nworkers=2\nmode=development\n",
    "Tickets/inbox.csv": "id,priority,service\nT44,P1,api\nT45,P2,db\nT46,P1,queue\nT47,P3,mail\n",
    "Tickets/closed.txt": "T12\nT26\nT35\n",
}

ORDERS = [
    ("Preserve the handoff", "archive/notes.txt",
     START["Documents/notes.txt"]),
    ("Isolate failures", "errors.txt",
     "08:02 ERROR queue full\n08:04 ERROR db timeout\n08:06 ERROR db timeout\n"),
    ("Priority dispatch", "priority.txt",
     "T44\nT46\n"),
    ("Restore the worker budget", "config/service.conf",
     "port=8000\nworkers=6\nmode=development\n"),
    ("Group failing endpoints", "unavailable.txt",
     "/orders\n"),
    ("Normalize asset ownership", "teams.txt",
     "PLATFORM\nSUPPORT\n"),
    ("Count timeouts", "metrics/count.txt",
     "2\n"),
    ("Create the evidence bundle", "bundle/sample.txt",
     "08:00 INFO api ready\n08:02 ERROR queue full\nPOST /orders 503\n"),
    ("Release manifest", "Projects/release.json",
     "{\"service\":\"desk\",\"port\":8000,\"enabled\":true}"),
    ("Build a service list", "report/services.txt",
     "api\ndb\nmail\nqueue\n"),
    ("Prepare an escalation", "bundle/escalation.txt",
     "08:02 ERROR queue full\n08:05 WARN connection reset\n"),
    ("Reconcile a queue", "report/all-ids.txt",
     "T12\nT26\nT35\nT44\nT45\nT46\nT47\n"),
]

DEFAULT_FOLDER = "TechQuest-lab"
LIMIT = 64 * 1024
MARKER = ".techquest-files"
VERSION = b"TechQuest file workshop 1\n"


class LabError(Exception):
    """A short, safe message suitable for a learner."""


def check_entry(info, directory):
    if stat.S_ISLNK(info.st_mode) or (
        getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT
    ):
        raise LabError("Use real files and folders, not links or reparse points.")
    if directory:
        if not stat.S_ISDIR(info.st_mode):
            raise LabError("A required folder is not a directory.")
    elif not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
        raise LabError("Use a regular file with no additional hard links.")


def root_path(folder, create=False):
    # Check each component before descending. Do not resolve a link into a target.
    root = Path(os.path.abspath(folder))
    if os.name == "nt" and root.drive.startswith("\\\\"):
        raise LabError("Choose a local folder on a drive.")
    for parent in reversed(root.parents):
        check_entry(parent.lstat(), True)
    if create:
        try:
            root.mkdir(mode=0o700)
        except FileExistsError:
            pass
    check_entry(root.lstat(), True)
    return root


def initialize(folder):
    root = root_path(folder, create=True)
    if any(root.iterdir()):
        raise LabError("Folder is not empty. Choose a different folder. Nothing was changed.")
    for subdir in sorted({Path(name).parent for name in START}):
        (root / subdir).mkdir()
    # Exclusive creation also refuses a name that appears after the empty check.
    for name, data in START.items():
        with (root / name).open("xb") as out:
            out.write(data.encode("utf-8"))
    with (root / MARKER).open("xb") as out:
        out.write(VERSION)
    return root


def read_bytes(root, name):
    # Only fixed one- or two-component fixture names are passed in by the grader.
    parts = Path(name).parts
    if len(parts) not in (1, 2) or any(p in {"..", "."} or Path(p).anchor for p in parts):
        raise LabError("Unexpected file path.")
    flags = os.O_RDONLY | getattr(os, "O_BINARY", 0) | getattr(os, "O_NONBLOCK", 0)
    if os.name == "posix":
        # Keep the parent open while checking and opening its child.
        directory_flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
        parent_fd = os.open(root, directory_flags)
        try:
            if len(parts) == 2:
                check_entry(os.stat(parts[0], dir_fd=parent_fd, follow_symlinks=False), True)
                child_fd = os.open(parts[0], directory_flags, dir_fd=parent_fd)
                os.close(parent_fd)
                parent_fd = child_fd
            before = os.stat(parts[-1], dir_fd=parent_fd, follow_symlinks=False)
            check_entry(before, False)
            fd = os.open(parts[-1], flags | os.O_NOFOLLOW, dir_fd=parent_fd)
        finally:
            os.close(parent_fd)
    else:
        path = root / name
        check_entry(path.parent.lstat(), True)
        before = path.lstat()
        check_entry(before, False)
        fd = os.open(path, flags)
    with os.fdopen(fd, "rb") as source:
        after = os.fstat(source.fileno())
        check_entry(after, False)
        if not os.path.samestat(before, after):
            raise LabError("File changed while checking. Try again.")
        content = source.read(LIMIT + 1)
    if len(content) > LIMIT:
        raise LabError("File exceeds the 64 KiB limit for this exercise.")
    return content


def text_file(root, name):
    raw = read_bytes(root, name)
    encoding = "utf-8-sig"
    if raw.startswith((codecs.BOM_UTF32_LE, codecs.BOM_UTF32_BE)):
        encoding = "utf-32"
    elif raw.startswith((codecs.BOM_UTF16_LE, codecs.BOM_UTF16_BE)):
        encoding = "utf-16"
    try:
        return raw.decode(encoding).replace("\r\n", "\n")
    except UnicodeError as error:
        raise LabError("Save this file as UTF-8 or Unicode text with a BOM.") from error


def unique_object(pairs):
    if len(dict(pairs)) != len(pairs):
        raise LabError("The JSON object contains a duplicate key.")
    return dict(pairs)


def compare(root, name, expected):
    actual = text_file(root, name)
    if name == "archive/notes.txt":
        if actual != expected or text_file(root, "Documents/notes.txt") != expected:
            return "Keep both copies identical to the original handoff, including the final line break."
    elif name == "Projects/release.json":
        try:
            obj = json.loads(actual, object_pairs_hook=unique_object)
        except (ValueError, RecursionError):
            return "The manifest must be valid JSON."
        # Python equates True with 1. Require the actual JSON Boolean.
        if obj != json.loads(expected) or obj["enabled"] is not True:
            return "Check the three keys, values and JSON types."
    else:
        got = actual.removesuffix("\n").split("\n")
        wanted = expected.removesuffix("\n").split("\n")
        if name == "metrics/count.txt" and len(got) == 1:
            got[0] = got[0].strip(" \t")  # Native wc may pad the count.
        if len(got) != len(wanted):
            return f"Found {len(got)} lines. Expected {len(wanted)}."
        for line_no, (left, right) in enumerate(zip(got, wanted), 1):
            if left != right:
                return f"Line {line_no} differs. Check order, spacing and case."
        if name == "config/service.conf" and text_file(root, "config/service.bak") != START[name]:
            return "The backup must match the original configuration."
    return ""


def grade(folder):
    root = root_path(folder)
    try:
        marker = read_bytes(root, MARKER)
    except FileNotFoundError:
        marker = None
    if marker != VERSION:
        raise LabError("This is not an initialized TechQuest file lab. Check the folder path.")
    results = []
    for title, name, expected in ORDERS:
        try:
            problem = compare(root, name, expected)
        except FileNotFoundError as error:
            problem = f"Missing {Path(error.filename).name}. Check its folder."
        except LabError as error:
            problem = str(error)
        except OSError:
            problem = "Cannot open this file. Check its type and local permissions."
        results.append((title, name, problem))
    return results


class FileLabTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name).resolve()
        self.root = initialize(self.base / "New lab")

    def errors(self):
        return [i for i, (_, _, why) in enumerate(grade(self.root), 1) if why]

    def solve(self):
        for _, name, expected in ORDERS:
            file = self.root / name
            file.parent.mkdir(exist_ok=True)
            file.write_bytes(expected.encode("utf-8"))
        (self.root / "config/service.bak").write_bytes(START["config/service.conf"].encode())

    def test_new_and_nonempty(self):
        self.assertEqual(self.errors(), list(range(1, 13)))
        with self.assertRaises(LabError):
            initialize(self.root)
        other = self.base / "existing"
        other.mkdir()
        initialize(other)
        self.assertEqual(len(grade(other)), 12)
        with self.assertRaises(LabError):
            grade(self.base)

    def test_each_order_independently(self):
        self.solve()
        self.assertEqual(self.errors(), [])
        for i, (_, name, _) in enumerate(ORDERS, 1):
            with self.subTest(order=i):
                file = self.root / name
                original = file.read_bytes()
                file.write_bytes(b"incorrect\n")
                self.assertEqual(self.errors(), [i])
                file.write_bytes(original)
        (self.root / "Documents/notes.txt").write_bytes(b"edited")
        (self.root / "config/service.bak").unlink()
        self.assertEqual(self.errors(), [1, 4])

    def test_windows_text_and_types(self):
        self.solve()
        for index, (_, name, expected) in enumerate(ORDERS):
            encoding = "utf-16" if index % 2 else "utf-8-sig"
            (self.root / name).write_bytes(expected.replace("\n", "\r\n").encode(encoding))
        (self.root / "metrics/count.txt").write_bytes(b"      2\r\n")
        manifest = self.root / "Projects/release.json"
        manifest.write_bytes(b'{"port":8000,"enabled":true,"service":"desk"}')
        self.assertEqual(self.errors(), [])
        for invalid in ('"true"', '1', 'false', 'false,"enabled":true'):
            manifest.write_bytes(('{"service":"desk","port":8000,"enabled":' + invalid + '}').encode())
            self.assertEqual(self.errors(), [9])

    def test_bounds_and_encoding(self):
        self.solve()
        (self.root / "errors.txt").write_bytes(b"\xff\x80")
        (self.root / "priority.txt").write_bytes(b"x" * (LIMIT + 1))
        self.assertEqual(self.errors(), [2, 3])

    def test_no_link_traversal(self):
        self.solve()
        foreign = self.base / "other"
        foreign.mkdir()
        try:
            (self.root / "archive").rename(foreign / "copy")
            (self.root / "archive").symlink_to(foreign / "copy", target_is_directory=True)
            (self.root / "errors.txt").rename(foreign / "log")
            (self.root / "errors.txt").symlink_to(foreign / "log")
            (self.base / "alias").symlink_to(self.root, target_is_directory=True)
        except (OSError, NotImplementedError):
            self.skipTest("Creating test links is unavailable on this system.")
        self.assertEqual(self.errors(), [1, 2])
        with self.assertRaises(LabError):
            grade(self.base / "alias")
        with self.assertRaises(LabError):
            initialize(self.base / "alias" / "new")

    def test_hard_links(self):
        self.solve()
        try:
            os.link(self.root / "errors.txt", self.base / "outside")
        except (OSError, NotImplementedError):
            self.skipTest("Hard links unavailable.")
        self.assertEqual(self.errors(), [2])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", nargs="?", choices=("init", "check"))
    parser.add_argument("folder", nargs="?", default=DEFAULT_FOLDER)
    parser.add_argument("--test", action="store_true", help="run self-tests in temporary folders")
    args = parser.parse_args()
    if args.test and not args.action:
        suite = unittest.defaultTestLoader.loadTestsFromTestCase(FileLabTests)
        return 0 if unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful() else 1
    if not args.action or args.test:
        parser.error("Choose init [folder], check [folder] or --test.")
    try:
        if args.action == "init":
            root = initialize(args.folder)
            print(f"Practice files created in {root}")
            print("Open README.md for the 12 work orders. Run check again after each attempt.")
            return 0
        results = grade(args.folder)
    except (LabError, OSError) as error:
        print(f"File lab: {error}", file=sys.stderr)
        return 2
    for number, (title, name, problem) in enumerate(results, 1):
        print(f"{number:2}  {'FIX ' if problem else 'PASS'}  {title} ({name})")
        if problem:
            print(f"          {problem}")
    passed = sum(not problem for _, _, problem in results)
    print(f"{passed}/{len(results)} work orders passed.")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
