#!/usr/bin/env python3
"""Publish the independently accepted SVG-Edit correction beside its first build."""
from pathlib import Path
from datetime import datetime, timezone
import json
import shutil
import tarfile
import tempfile

HERE = Path(__file__).resolve().parent
STUDY = HERE.parent
ROOT = STUDY.parents[1]
CORRECTION = STUDY / "follow-up/f03-focus"
DOCS = ROOT / "docs/arena"
WEB = "https://github.com/susuky/productive-ui/blob/main/"

def publish():
    state = json.loads((CORRECTION / "correction.json").read_text())
    assert state["status"] == "passed-independent-review"
    version = state["reviewEntry"].split("/")[0]
    short_version = version.removeprefix("reviewed-")
    review_name = "independent-" + short_version
    assert (CORRECTION / review_name / "FINAL").read_text().strip().startswith("PASS")
    target = DOCS / "candidates/fifth-f03-corrected"
    if target.exists():
        shutil.rmtree(target)
    with tempfile.TemporaryDirectory(dir=CORRECTION) as tmp:
        with tarfile.open(CORRECTION / version / "snapshot.tar.xz", "r:xz") as archive:
            archive.extractall(tmp, filter="data")
        extracted = Path(tmp)
        shutil.copytree(extracted / "site", target)
        notices = {
            "LICENSE-MIT.txt": "LICENSE-SVG-Edit.txt",
            "src/editor/components/jgraduate/LICENSE-Apache2.0.txt": "LICENSE-jGraduate-Apache2.0.txt",
            "package.json": "LICENSE-package-declaration.json",
            "licenseInfo.json": "licenseInfo.json",
        }
        for source, name in notices.items():
            shutil.copy2(extracted / "source" / source, target / name)
    shutil.copy2(ROOT / "LICENSE", target / "LICENSE-Productive-UI.txt")
    record_path = DOCS / "runs/fifth-f03.json"
    record = json.loads(record_path.read_text())
    record["followUp"] = {
        "summary": f"The {short_version} correction passed independent review for native keyboard and file operations, storage choices and palette editing on desktop and phone. First-submission scores are unchanged.",
        "evidence": WEB + "arena/transfer-fifth/follow-up/f03-focus/README.md",
        "requiresRepair": False,
        "version": version,
        "correctedSource": "candidates/fifth-f03-corrected/index.html",
        "repairEvidence": WEB + "arena/transfer-fifth/follow-up/f03-focus/" + review_name + "/review.md",
    }
    record_path.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    all_records = sorted(
        [json.loads(p.read_text()) for p in (DOCS / "runs").glob("*.json")
         if json.loads(p.read_text()).get("published")],
        key=lambda row: row["id"])
    (DOCS / "data.js").write_text(
        "window.ARENA_RESULTS = " +
        json.dumps(all_records, ensure_ascii=False, separators=(",", ":")).replace("</script", "<\\/script") + ";\n")
    page = DOCS / "transfer-fifth-study.html"
    html = page.read_text()
    block = ('<section id="svg-correction"><h2>Editor correction</h2><p>'
             '<a href="candidates/fifth-f03-corrected/index.html">Open the corrected SVG editor</a>'
             ' for native history, text, units and named palettes. '
             '<a href="' + record["followUp"]["repairEvidence"] + '">Independent v29 review</a> verified '
             'keyboard and touch workflows, storage choices, native file operations and palette editing at three sizes. '
             '<a href="' + WEB + 'arena/transfer-fifth/follow-up/f03-focus/README.md">'
             'Read the independent review and replay every retained revision</a>. '
             'Original first-submission outcomes remain unchanged.</p></section>')
    if '<section id="svg-correction">' in html:
        start = html.index('<section id="svg-correction">')
        html = html[:start] + block + html[html.index('</section>', start)+len('</section>'):]
    else:
        html = html.replace('<section><h2>Conditions and evidence</h2>', block + '\n<section><h2>Conditions and evidence</h2>', 1)
    assert '<section id="svg-correction">' in html
    page.write_text(html)
    publication = {
        "preparedAt": datetime.now(timezone.utc).isoformat(),
        "status": "prepared-for-deployment",
        "version": version,
        "entry": str(target.relative_to(ROOT) / "index.html"),
        "review": str((CORRECTION / review_name).relative_to(ROOT)),
        "source": str((CORRECTION / version / "snapshot.tar.xz").relative_to(ROOT)),
        "firstScores": "Preserved unchanged.",
    }
    (CORRECTION / "publication.json").write_text(json.dumps(publication, indent=2) + "\n")
    return publication

if __name__ == "__main__":
    print(json.dumps(publish()))
