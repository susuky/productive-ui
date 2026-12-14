#!/usr/bin/env python3
"""Publish the independently reviewed Graph Review search correction."""
from pathlib import Path
import json
import shutil
import re
from datetime import datetime, timezone
from shared_runtime import share_runtime

HERE = Path(__file__).resolve().parent
STUDY = HERE.parent
ROOT = STUDY.parents[1]
CORRECTION = STUDY / "follow-up/graph-search"
DOCS = ROOT / "docs/arena"

def update_public_docs(target):
    notice = target / "UPSTREAM.md"
    text = notice.read_text()
    text = text.replace("(product/LICENSE)", "(LICENSE)")
    text = text.replace("(product/README.md)", "(README.md)")
    text = text.replace("(product/third-party/)", "(third-party/)")
    run = """## Run

From the Productive UI repository root, serve the published site:

    python3 -m http.server 8000 --bind 127.0.0.1 --directory docs

Open [Graph Review](http://127.0.0.1:8000/arena/candidates/sixth-g12-corrected/).
The supplied [example graph](dependencies.dot) can be opened locally.
Stop the server with Ctrl+C.

"""
    text = re.sub(r"## Run\n.*?(?=## Distribution)", run, text, flags=re.S)
    distribution = """## Distribution

This is the independently reviewed Graph Review extension and search correction.
Its [complete standalone source and runtime](https://github.com/susuky/productive-ui/tree/main/arena/transfer-sixth/follow-up/graph-search/reviewed-v1/site)
remain in the recorded version. For a standalone copy, download that complete
directory and serve it over local HTTP.

The published website shares unchanged libraries from
[the local Graphviz runtime](../../shared/graphviz-ecaf161/) across the recorded
products. Keep that directory at its relative location when copying the published
site. The original [README](README.md), [license](LICENSE) and
[third-party notices](third-party/) are included here.

The original Share action requests a short URL through AllOrigins and is.gd and
uses its local compressed-URL fallback on network failure. Loading a graph through
a remote URL requests that URL. Ordinary editing, layout and image exports run
locally.

"""
    text = re.sub(r"## Distribution\n.*?(?=## Dependencies and notices)", distribution, text, flags=re.S)
    notice.write_text(text)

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
    update_public_docs(target)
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
