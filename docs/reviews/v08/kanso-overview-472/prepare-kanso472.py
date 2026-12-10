"""Reconstruct Kanso472 from the published Kanso427 archive and maintained overlays."""
from pathlib import Path
import argparse, json, subprocess, sys, zipfile
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("baseline_zip")
parser.add_argument("destination")
args=parser.parse_args()
here=Path(__file__).resolve().parent
destination=Path(args.destination).resolve()
subprocess.run([sys.executable,str(here.parent/"kanso-finish-466"/"prepare-kanso466.py"),args.baseline_zip,str(destination)],check=True)
with zipfile.ZipFile(here/"source-overlay.zip") as archive:
    archive.extractall(destination)
print(json.dumps({"release":"472","source":str(destination),"sourceFiles":573,"overlayOwners":4}))
