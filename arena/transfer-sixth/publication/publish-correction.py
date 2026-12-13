#!/usr/bin/env python3
"""Publish the independently reviewed Graph Review search correction."""
from pathlib import Path
import json
import shutil
from datetime import datetime, timezone
from shared_runtime import share_runtime

HERE = Path(__file__).resolve().parent
STUDY = HERE.parent
ROOT = STUDY.parents[1]
CORRECTION = STUDY / "follow-up/graph-search"
DOCS = ROOT / "docs/arena"

def publish():
    review = json.loads((CORRECTION / "independent/results.json").read_text())
    assert review["verdict"] == "PASS"
    target = DOCS / "candidates/sixth-g12-corrected"
    if target.exists():
        shutil.rmtree(target)
    shutil.copytree(CORRECTION / "reviewed-v1/site", target)
    shared = share_runtime(target, STUDY / "inputs/graph-notes/product",
                           DOCS / "shared/graphviz-ecaf161")
    shutil.copy2(ROOT / "LICENSE", target / "LICENSE-Productive-UI.txt")
    record = {
        "publishedAt": datetime.now(timezone.utc).isoformat(),
        "entry": "docs/arena/candidates/sixth-g12-corrected/index.html",
        "originalFirst": "arena/transfer-sixth/firsts/g12",
        "fixedVersion": "arena/transfer-sixth/follow-up/graph-search/reviewed-v1",
        "review": "arena/transfer-sixth/follow-up/graph-search/independent/results.json",
        "sharedAssets": shared,
        "firstScores": "Preserved unchanged."
    }
    (CORRECTION / "publication.json").write_text(json.dumps(record, indent=2) + "\n")
    return record

if __name__ == "__main__":
    print(json.dumps(publish()))
