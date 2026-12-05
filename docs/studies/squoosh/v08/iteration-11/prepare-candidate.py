#!/usr/bin/env python3
"""Build iteration 11 from a frozen iteration 10 checkout and six CSS overlays."""
from argparse import ArgumentParser
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[5]
DOC = Path(__file__).resolve().parent

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, default=ROOT / ".artifacts/v08/squoosh-iteration-10-after")
    parser.add_argument("--runtime", type=Path, default=ROOT / "evidence/v08/squoosh-iteration-11/runtime")
    args = parser.parse_args()
    base, runtime = args.base.resolve(), args.runtime.resolve()
    if runtime.exists():
        parser.error("Runtime already exists; choose a fresh --runtime path for a new build.")
    shutil.copytree(base, runtime, symlinks=True, ignore=shutil.ignore_patterns("node_modules", ".git", "build", ".tmp"))
    dependencies = base / "node_modules"
    if dependencies.exists():
        (runtime / "node_modules").symlink_to(dependencies.resolve(), target_is_directory=True)
    else:
        subprocess.run(["npm", "ci"], cwd=runtime, check=True)
    for source in (DOC / "source").rglob("*"):
        if source.is_file():
            target = runtime / source.relative_to(DOC / "source")
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
    subprocess.run(["npm", "run", "build"], cwd=runtime, check=True)
    print(f"Built {runtime / 'build'}")

if __name__ == "__main__":
    main()
