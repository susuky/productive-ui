#!/usr/bin/env python3
"""Start the complete local Soundings workspace."""
import argparse
import os
from pathlib import Path
import sys
root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description="Open a local Soundings day workspace.")
parser.add_argument("--port", type=int, default=27141)
parser.add_argument("--state", default=str(root / "runtime" / "day.json"))
parser.add_argument("--empty", action="store_true")
args = parser.parse_args()
command = [sys.executable, str(root / "app" / "server.py"), "--port", str(args.port), "--state", args.state]
if args.empty:
    command.append("--empty")
os.execv(sys.executable, command)
