#!/usr/bin/env python3
"""Start the frozen Kanso candidate in an isolated local workspace."""
import argparse
import os
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--workspace", type=Path, required=True)
parser.add_argument("--port", type=int, required=True)
parser.add_argument("--preview", type=int)
parser.add_argument("--dist", type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[4]
artifacts = root / ".artifacts" / "kanso-refinement-42"
os.environ.update({
    "KANSO_REVIEW_SOURCE": str(artifacts / "source-final-v2"),
    "KANSO_V08_DIST": str(args.dist.resolve() if args.dist is not None else artifacts / "dist-final-v2"),
    "KANSO_V08_DATA": str(args.workspace.resolve()),
    "KANSO_V08_PORT": str(args.port),
    "KANSO_V08_PREVIEW": str(args.preview if args.preview is not None else args.port + 1),
})
os.execvp("node", ["node", str(Path(__file__).with_name("empty-fixture.mjs"))])
