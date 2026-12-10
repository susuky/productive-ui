"""Reconstruct frozen Kanso466 through the published 427 -> 433 -> 443 -> 461 source chain."""
from pathlib import Path
import argparse, json, subprocess, sys, zipfile
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("baseline_zip", help="Original public Kanso427 source archive")
parser.add_argument("destination", help="New source directory")
args = parser.parse_args()
here = Path(__file__).resolve().parent
destination = Path(args.destination).resolve()
previous = here.parent/"release-checks"/"current-refinements-456"/"prepare-kanso461.py"
subprocess.run([sys.executable, str(previous), args.baseline_zip, str(destination)], check=True)
with zipfile.ZipFile(here/"source-overlay.zip") as archive:
    archive.extractall(destination)
print(json.dumps({"release": "466", "source": str(destination), "layers": ["kanso433", "kanso443", "kanso461", "kanso466"], "sourceFiles": 573}))
