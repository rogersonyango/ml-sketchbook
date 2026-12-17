"""Run every notebook top to bottom, which rewrites the JSON fixtures in /fixtures.

    pip install -r notebooks/requirements.txt
    python3 notebooks/export_fixtures.py

The TypeScript parity tests read those fixtures, so run this after changing a notebook.
"""

import os
from pathlib import Path

import nbformat
from nbclient import NotebookClient

HERE = Path(__file__).resolve().parent
os.environ.setdefault("MPLBACKEND", "Agg")

for path in sorted(HERE.glob("[0-9][0-9]_*.ipynb")):
    nb = nbformat.read(path, as_version=4)
    NotebookClient(nb, timeout=120, kernel_name="python3", resources={"metadata": {"path": str(HERE)}}).execute()
    nbformat.write(nb, path)
    print(f"ran {path.name}")
