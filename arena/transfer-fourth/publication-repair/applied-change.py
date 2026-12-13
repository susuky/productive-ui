#!/usr/bin/env python3
"""Publish the observed storage behavior and the separately reviewed map repair."""
from pathlib import Path
import json
import shutil

ROOT = Path(__file__).resolve().parents[3]
WEB = "https://github.com/susuky/productive-ui/blob/main/"
method = "Original submissions and anonymous judgments are preserved in the repository. Live previews receive per-run storage isolation and indexing metadata."
note = '<p>Each live preview keeps its own browser storage. Import a workspace file to continue existing work in a preview. The <a href="' + WEB + 'scripts/build-pages.py">Pages build</a> scopes storage to each run and adds indexing metadata; original source files and offline replay inputs remain preserved.</p>'
repair = '<p>Further rapid-selection testing found that the original r12 map could select the wrong final point. The <a href="candidates/transfer4-r12-corrected/index.html">corrected map preview</a> passed independent editing, handoff and native map tests at five screen sizes. <a href="' + WEB + 'arena/transfer-fourth/follow-up/r12-correction/README.md">Read the original failure and repair evidence</a>. First-submission scores and judgments retain their original values.</p>'

for rel in ["arena/transfer-fourth/publication/publish.py", ".artifacts/joint-iteration/mature-extension/publish.py"]:
    target = ROOT / rel
    text = target.read_text()
    old = 'method="Preserved first submission and original anonymous judgments. No product edits during publication."'
    new = 'method=' + json.dumps(method) + ', storage="per-run", deploymentSource=WEB + "scripts/build-pages.py"'
    if old in text:
        text = text.replace(old, new)
    anchor = "page.extend([\n"
    injected = anchor + "    " + repr(note) + ",\n"
    if note not in text:
        assert anchor in text
        text = text.replace(anchor, injected, 1)
    if rel.startswith("arena/"):
        injection = "    " + repr(repair) + ",\n"
        if repair not in text:
            text = text.replace(anchor, anchor + injection, 1)
        insert = '''    if rid == "r12":
        record["followUp"] = dict(
            requiresRepair=True,
            summary="Further testing of this first submission found missed rapid marker selections. A separately corrected copy passed independent review.",
            evidence=WEB + "arena/transfer-fourth/follow-up/r12/README.md",
            correctedSource="candidates/transfer4-r12-corrected/index.html",
            repairEvidence=WEB + "arena/transfer-fourth/follow-up/r12-correction/README.md")
'''
        before = '    save(DOCS / "runs" / ("transfer4-" + rid + ".json"), record)'
        if insert not in text:
            assert before in text
            text = text.replace(before, insert + before)
    text = text.replace('Each published preview links to its original capture and recorded state.', 'The Original preview sources index maps each preview to its recorded PNG and state.')
    target.write_text(text)

for target in (ROOT / "docs/arena/runs").glob("transfer4-r*.json"):
    value = json.loads(target.read_text())
    value["publication"].update(method=method, storage="per-run", deploymentSource=WEB + "scripts/build-pages.py")
    if value["id"] == "transfer4-r12":
        value["followUp"] = dict(
            requiresRepair=True,
            summary="Further testing of this first submission found missed rapid marker selections. A separately corrected copy passed independent review.",
            evidence=WEB + "arena/transfer-fourth/follow-up/r12/README.md",
            correctedSource="candidates/transfer4-r12-corrected/index.html",
            repairEvidence=WEB + "arena/transfer-fourth/follow-up/r12-correction/README.md")
    target.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")

target = ROOT / "docs/arena/transfer-fourth-study.html"
text = target.read_text()
anchor = "<section><h2>Conditions and evidence</h2>"
if note not in text:
    assert anchor in text
    text = text.replace(anchor, note + "\n" + repair + "\n" + anchor)
text = text.replace('Each published preview links to its original capture and recorded state.', 'The Original preview sources index maps each preview to its recorded PNG and state.')
target.write_text(text)

target = ROOT / "docs/arena/arena.js"
text = target.read_text().replace('>Open candidate</a>', '>Open isolated preview</a>')
before = ''' const followUp=run.followUp?'<p class="reach">'+esc(run.followUp.summary)+' <a href="'+esc(run.followUp.evidence)+'">Follow-up observation</a></p>':'';'''
after = ''' const followUp=run.followUp?'<p class="reach">'+esc(run.followUp.summary)+' <a href="'+esc(run.followUp.evidence)+'">Follow-up observation</a>'+(run.followUp.correctedSource?' · <a href="'+esc(run.followUp.correctedSource)+'">Open corrected preview</a> · <a href="'+esc(run.followUp.repairEvidence)+'">Repair evidence</a>':'')+'</p>':'';'''
if after not in text:
    assert before in text
    text = text.replace(before, after)
target.write_text(text)

source = ROOT / "arena/transfer-fourth/follow-up/r12-correction/site"
dest = ROOT / "docs/arena/candidates/transfer4-r12-corrected"
if not dest.exists():
    shutil.copytree(source, dest)

records = [json.loads(p.read_text()) for p in sorted((ROOT / "docs/arena/runs").glob("*.json"))]
records = sorted([r for r in records if r.get("published")], key=lambda r: r["id"])
(ROOT / "docs/arena/data.js").write_text("window.ARENA_RESULTS = " + json.dumps(records, ensure_ascii=False, indent=2).replace("</script", "<\\/script") + ";\n")
print("Updated 36 publication records, preview entry, research disclosure and separately repaired map.")
