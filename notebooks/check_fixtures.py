"""Check that rerunning the notebooks reproduces the committed fixtures.

    cp -r fixtures /tmp/committed-fixtures
    python notebooks/export_fixtures.py
    python notebooks/check_fixtures.py /tmp/committed-fixtures fixtures

A byte-for-byte `git diff` is too strict: NumPy hands matrix products to BLAS,
and BLAS adds things up in an order that depends on the CPU, so the last digit
or two of a float can differ between machines. This compares the files as
data instead. Labels, counts, decisions and structure must match exactly;
floats must agree to within a relative 1e-9.
"""

import json
import sys
from pathlib import Path

REL_TOL = 1e-9
MAX_REPORTED = 10


def compare(a, b, where, problems):
    if isinstance(a, bool) or isinstance(b, bool):
        if a is not b:
            problems.append(f"{where}: {a!r} != {b!r}")
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)):
        if isinstance(a, int) and isinstance(b, int):
            if a != b:
                problems.append(f"{where}: {a} != {b}")
        elif abs(a - b) > REL_TOL * max(1.0, abs(a), abs(b)):
            problems.append(f"{where}: {a!r} != {b!r}")
    elif isinstance(a, dict) and isinstance(b, dict):
        if a.keys() != b.keys():
            problems.append(f"{where}: keys differ: {sorted(a.keys() ^ b.keys())}")
            return
        for k in a:
            compare(a[k], b[k], f"{where}.{k}", problems)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            problems.append(f"{where}: length {len(a)} != {len(b)}")
            return
        for i, (x, y) in enumerate(zip(a, b)):
            compare(x, y, f"{where}[{i}]", problems)
    elif a != b:
        problems.append(f"{where}: {a!r} != {b!r}")


def main(committed_dir, fresh_dir):
    committed = {p.name: p for p in Path(committed_dir).glob("*.json")}
    fresh = {p.name: p for p in Path(fresh_dir).glob("*.json")}
    failed = False

    for name in sorted(committed.keys() ^ fresh.keys()):
        print(f"✗ {name}: only in {'the committed' if name in committed else 'the fresh'} fixtures")
        failed = True

    for name in sorted(committed.keys() & fresh.keys()):
        problems = []
        compare(json.loads(committed[name].read_text()), json.loads(fresh[name].read_text()), name, problems)
        if problems:
            failed = True
            print(f"✗ {name}: {len(problems)} difference(s)")
            for p in problems[:MAX_REPORTED]:
                print(f"    {p}")
        else:
            print(f"✓ {name}")

    if failed:
        print("\nThe notebooks no longer reproduce the committed fixtures. Rerun them and commit the result:")
        print("    python notebooks/export_fixtures.py")
    return 1 if failed else 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1], sys.argv[2]))
