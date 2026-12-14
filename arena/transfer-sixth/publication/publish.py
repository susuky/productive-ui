#!/usr/bin/env python3
"""Publish all frozen sixth-study firsts and anonymous judgments after review."""
from collections import Counter
from datetime import datetime, timezone
from html import escape as e
from pathlib import Path
import json
import shutil
import subprocess
import sys
from PIL import Image
from shared_runtime import share_runtime

HERE = Path(__file__).resolve().parent
STUDY = HERE.parent
ROOT = STUDY.parents[1]
DOCS = ROOT / "docs/arena"
WEB = "https://github.com/susuky/productive-ui/blob/main/"
TREE = "https://github.com/susuky/productive-ui/tree/main/"
NAMES = {"heat-sheet": "Heat Sheet", "label-sheet": "Paperform", "graph-notes": "Graph Review"}
DESCRIPTIONS = {
    "heat-sheet": "Build a swimming meet tool for seeded heats, corrections, scratches, lane swaps and editable handoff.",
    "label-sheet": "Improve the original A4 label editor with geometric feedback, preserved work and exact printed output.",
    "graph-notes": "Add node review notes to the complete GraphvizOnline editor, preserving DOT editing and native outputs."
}
PUBLIC_TASKS = {name: "sixth-" + name for name in NAMES}
LABELS = {"no-skill": "No additional skill", "release": "Productive UI · release", "candidate": "Productive UI · candidate", "oil-ui": "Oil UI"}
SIZES = {"desktop": [1440, 900], "mobile": [390, 640], "short": [320, 480]}
load = lambda p: json.loads(p.read_text())
def save(p, value):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
def pick(d, *keys):
    return next((d[k] for k in keys if d.get(k) is not None), None)
def duration(v):
    return "Not recorded" if v is None else f"{v:.1f} s"
def href(p, label, tree=False):
    return '<a href="' + (TREE if tree else WEB) + e(str(p)) + '">' + e(label) + '</a>'

protocol = load(STUDY / "protocol.json")
identity = load(STUDY / "identity-reveal.json")
results = load(STUDY / "results.json")
decision = load(STUDY / "decision.json")
selection = load(HERE / "preview-selection.json")
assert len(identity) == results["firstSubmissions"] == 36
assert results["observedCoreRecords"] == 432
assert selection["plannedPreviewCount"] == 216
assert decision.get("decision") and decision.get("publicSummary")
reviews = {}
for task in protocol["tasks"]:
    for rep in range(1, 4):
        folder = STUDY / "reviews" / task / f"group-{rep}"
        reviews[task, rep] = {
            "folder": folder, "visual": load(folder / "visual.json"),
            "ranks": load(folder / "rankings.json"), "results": load(folder / "results.json")
        }

subprocess.run([sys.executable, str(HERE / "publish-correction.py")], check=True)

records, previews = [], []
now = datetime.now(timezone.utc).isoformat()
image_dir = DOCS / "images/transfer-sixth"
image_dir.mkdir(parents=True, exist_ok=True)
timing = {r["id"]: r for r in results["timing"]}
effective_checks = {(r["id"], r["check"]): r for r in results["coreObservations"]}
for row in identity:
    task, rep, alias, rid = row["task"], row["repetition"], row["alias"], row["id"]
    review = reviews[task, rep]
    product = next(p for p in review["results"]["products"] if p["alias"] == alias)
    delivery = load(STUDY / "firsts" / rid / "delivery.json")
    checks = []
    for c in product["checks"]:
        effective = effective_checks[rid, c["id"]]
        observed_check = dict(key=c["id"], name=c.get("name", c["id"]),
            status={"pass": "passed", "fail": "failed"}.get(effective["status"], effective["status"]),
            detail=effective.get("observation", ""), evidence=effective.get("evidence", []),
            source=WEB + "arena/transfer-sixth/" + effective["source"])
        if "originalJudgment" in effective:
            observed_check["originalJudgment"] = effective["originalJudgment"]
            observed_check["adjudicationReview"] = WEB + "arena/transfer-sixth/adjudication/G11/review.md"
        checks.append(observed_check)
    counts = Counter(c["status"] for c in checks)
    shots = {"initial": {}, "active": {}}
    for state in shots:
        for slot, size in SIZES.items():
            folder = STUDY / "visual" / task / alias / ("x".join(map(str, size)))
            original = folder / selection["tasks"][task][state]
            note = ""
            if not original.is_file():
                original = folder / "first-blocked.png"
                assert original.is_file(), (rid, size, state, "Preserve the actual blocked view before publication.")
                note = "The planned state was not reached; this is the preserved blocked view. See observed.json."
            target = image_dir / f"{rid}-{size[0]}x{size[1]}-{state}.webp"
            with Image.open(original) as im:
                assert list(im.size) == size, original
                im.save(target, "WEBP", lossless=True, method=6)
            shots[state][slot] = str(target.relative_to(DOCS))
            previews.append(dict(id="sixth-" + rid, alias=alias, task=task, repetition=rep,
                state=state, viewport=size, original=str(original.relative_to(ROOT)),
                published=str(target.relative_to(ROOT)), note=note,
                conversion="Lossless WebP; original dimensions and pixels retained."))

    source = DOCS / "candidates" / ("sixth-" + rid)
    if source.exists():
        shutil.rmtree(source)
    original_site = STUDY / "firsts" / rid / "site"
    shutil.copytree(original_site, source)
    shared_assets = None
    if task == "graph-notes":
        shared_assets = share_runtime(source, STUDY / "inputs/graph-notes/product", DOCS / "shared/graphviz-ecaf161")
        shared_assets["sharedDirectory"] = "docs/arena/shared/graphviz-ecaf161"
    license_files = ["LICENSE-Productive-UI.txt"]
    shutil.copy2(ROOT / "LICENSE", source / license_files[0])
    licenses = [{"name": "Productive UI contributions", "spdx": "MIT", "source": WEB + "LICENSE"}]
    if task == "graph-notes":
        license_files.append("LICENSE")
        license_files.extend(str(p.relative_to(source)) for p in sorted((source / "third-party").glob("*")) if p.is_file())
        licenses.append({"name": "GraphvizOnline core", "spdx": "BSD-3-Clause",
                         "source": WEB + f"arena/transfer-sixth/firsts/{rid}/site/LICENSE"})
    condition = row["condition"]
    revision = protocol["release"] if condition == "release" else protocol["candidate"] if condition == "candidate" else protocol["competitor"]["revision"] if condition == "oil-ui" else None
    folder = str(review["folder"].relative_to(ROOT))
    observed = timing[rid]
    record = dict(
        kind="agent-evaluation", id="sixth-" + rid, task=PUBLIC_TASKS[task], studyTask=task, entry="index.html",
        prompt=f"arena/transfer-sixth/inputs/{task}/TASK.md", candidate=str(source.relative_to(ROOT)),
        status="completed", cohort="skill-transfer-sixth-2026-12-13", split="repeat",
        model=protocol["model"], modelSettings=protocol["reasoning"],
        fixtureRevision="transfer-sixth-inputs-2026-12-13",
        arm="productive-ui" if condition in ["release", "candidate"] else condition,
        armName=LABELS[condition], condition=condition, skillRevision=revision,
        budget=dict(seconds=900, enforced=False, tokens=None), serviceMode="local", services=[],
        tools=["WebCodex ll1", "Node", "Playwright", "Chrome"], repetition=rep,
        generation=dict(seconds=observed["workingSeconds"], inputTokens=None, outputTokens=None, totalTokens=None, costUSD=None),
        timing=dict(**observed, method=pick(delivery, "timingBasis", "timeBasis") or "Builder-recorded UTC and observed working duration; original delivery retained."),
        interruptions=delivery.get("interventions", []), formatVersion=1,
        evaluatorRevision="transfer-sixth-" + task + "-v1",
        generatedAt=pick(delivery, "endedAt", "completedAt") or now, published=True,
        environment=review["results"].get("environment"),
        method=dict(desktop=dict(width=1440, height=900), mobile=dict(width=390, height=640),
                    short=dict(width=320, height=480), protocol="arena/transfer-sixth/protocol.json",
                    states=protocol["review"]["states"][task], review=folder),
        checks=checks, licenses=licenses,
        summary=dict(passed=counts["passed"], failed=counts["failed"],
                     unassessed=len(checks)-counts["passed"]-counts["failed"], total=len(checks)),
        observations=dict(anonymousAlias=alias, firstFailures=product.get("firstFailures", []),
                          recovery=product.get("recovery", []), browserErrors=product.get("browserErrors", []),
                          majorDataLoss=product.get("majorDataLoss"),
                          additional=product.get("additional", product.get("supplementary", [])),
                          additionalTransfer=product.get("additionalTransfer"),
                          additionalRegression=product.get("additionalRegression"),
                          keyboardEvidence=product.get("keyboardEvidence"),
                          importFlow=product.get("importFlow"),
                          versionTransfer=product.get("versionTransfer"),
                          localReopen=product.get("localReopen"),
                          reviewNotes=WEB + folder + "/review.md"),
        screenshots=shots["initial"], activeScreenshots=shots["active"],
        visualVotes=[dict(kind="independent-ai-review", model=protocol["model"],
                         reviewedAt=review["ranks"].get("judgedAt"),
                         evidence=WEB + folder + "/rankings.json", visualEvidence=WEB + folder + "/visual.json",
                         alias=alias, visualOrder=review["visual"]["order"], easeOrder=review["ranks"]["ease"],
                         overallOrder=review["ranks"]["overall"])],
        sourceFiles=sorted(str(p.relative_to(source)) for p in source.rglob("*") if p.is_file()),
        source="candidates/sixth-" + rid + "/index.html",
        runNotes=WEB + f"arena/transfer-sixth/firsts/{rid}/delivery.json",
        publication=dict(publishedAt=now, method="First submissions, matched captures and independent judgments are retained. Pages scopes browser storage per preview and adds indexing metadata.",
                         storage="per-run", deploymentSource=WEB + "scripts/build-pages.py",
                         addedLicenseFiles=license_files,
                         preservedOriginal=TREE + f"arena/transfer-sixth/firsts/{rid}/site",
                         developmentFixturesInOriginal=[], sharedAssets=shared_assets))
    if task == "graph-notes":
        record["upstreamSource"] = TREE + f"arena/transfer-sixth/firsts/{rid}/site"
        record["observations"]["shareAdjudication"] = WEB + "arena/transfer-sixth/adjudication/G11/review.md"
    if rid in ["g03", "g06", "g09", "g12"]:
        record["followUp"] = {
            "summary": "Further native testing found toolbar Find could send typing into the DOT document. Original first outcomes are retained.",
            "evidence": WEB + "arena/transfer-sixth/reviews/graph-notes/group-1/review.md"
        }
        if rid == "g12":
            record["followUp"].update(
                correctedSource="candidates/sixth-g12-corrected/index.html",
                repairEvidence=WEB + "arena/transfer-sixth/follow-up/graph-search/README.md")
    supplemental = decision.get("supplementalMajorDataLoss", {})
    if alias in [supplemental.get("alias"), supplemental.get("comparison")]:
        record["observations"]["adoptionFollowup"] = dict(
            source=WEB + "arena/transfer-sixth/decision.json",
            originalCoreJudgmentRetained=True,
            observation=supplemental,
            role="candidate" if alias == supplemental.get("alias") else "release")
        record.setdefault("followUp", {})["adoptionEvidence"] = WEB + "arena/transfer-sixth/adoption-review/replay.json"
        if alias == supplemental.get("alias"):
            record["followUp"]["summary"] = "A matched follow-up found toolbar Find overwrote a newly edited graph. Reload retained only the search text; Undo and Back did not restore the new node and edge. The original blind judgment remains separate."
            record["followUp"]["evidence"] = WEB + "arena/transfer-sixth/adoption-review/replay.json"
    if condition == "candidate":
        record["skillSource"] = WEB + "arena/transfer-sixth/guides/candidate/GUIDE.md"
    elif condition == "release":
        record["skillSource"] = "https://github.com/susuky/productive-ui/blob/" + protocol["release"] + "/skills/productive-ui/SKILL.md"
    elif condition == "oil-ui":
        record["skillSource"] = "https://github.com/oil-oil/oil-ui/tree/" + protocol["competitor"]["revision"]
    save(DOCS / "runs" / ("sixth-" + rid + ".json"), record)
    records.append(record)

save(STUDY / "preview-sources.json", previews)
assert len(previews) == 216
all_records = sorted([load(p) for p in (DOCS / "runs").glob("*.json") if load(p).get("published")], key=lambda r: r["id"])
(DOCS / "data.js").write_text("window.ARENA_RESULTS = " + json.dumps(all_records, ensure_ascii=False, indent=2).replace("</script", "<\\/script") + ";\n")

def head(title, description, file):
    url = "https://susuky.github.io/productive-ui/arena/" + file
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            + '<title>' + e(title) + ' · Productive UI Arena</title><meta name="description" content="' + e(description) + '">'
            + '<link rel="canonical" href="' + url + '"><meta property="og:title" content="' + e(title) + ' · Productive UI Arena">'
            + '<meta property="og:description" content="' + e(description) + '"><meta property="og:url" content="' + url + '">'
            + '<link rel="stylesheet" href="arena.css"><style>.study{max-width:1100px;margin:auto;padding:24px}h1{font-size:clamp(2rem,5vw,3.5rem);line-height:1.1}.study>section{margin:2.5rem 0}.study p{max-width:78ch;line-height:1.6}.table-scroll{overflow-x:auto}.batch-table th,.batch-table td{word-break:normal;overflow-wrap:normal}.batch-table small{display:block;margin-top:.35rem;font-weight:400}.study a{text-underline-offset:.2em}.lead{font-size:1.15rem}.facts{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}@media(max-width:480px){.study{padding:16px}.batch-table th,.batch-table td{padding:10px 8px}}</style></head>')

page = [head("Swim heats, label sheets and the complete GraphvizOnline", "36 first builds, nine anonymous comparisons, actual files and 432 fixed core checks.", "transfer-sixth-study.html"),
    '<body><main class="study"><a href="./?view=results">← Arena</a><h1>Swim heats, label sheets and the complete GraphvizOnline</h1>',
    '<p class="lead">Build a new product, improve an existing workflow and extend a complete mature editor. Four conditions, three attempts per task.</p>',
    '<dl class="facts"><div><dt>First builds</dt><dd>36 / 36</dd></div><div><dt>Anonymous comparisons</dt><dd>9 groups</dd></div><div><dt>Model</dt><dd>gpt-6.3-astra · max</dd></div><div><dt>Working target</dt><dd>900 seconds</dd></div></dl>',
    '<section><h2>Release decision</h2><p>' + e(decision["publicSummary"]) + '</p><p>'
    + href("arena/transfer-sixth/decision.json", "Recorded decision") + ' · '
    + href("arena/transfer-sixth/adoption-review/review.md", "Independent adoption review") + ' · '
    + href("arena/transfer-sixth/README.md", "Research and observed failures") + '</p></section>',
    '<section><h2>Anonymous preference</h2><div class="table-scroll"><table class="batch-table"><thead><tr><th>Candidate vs</th><th>Visual</th><th>Ease</th><th>Overall</th></tr></thead><tbody>']
for other in ["oil-ui", "release", "no-skill"]:
    cells = []
    for metric in ["visual", "ease", "overall"]:
        r = results["preference"][metric][other]
        cells.append(f'<td>{r["wins"]} / {r["ties"]} / {r["losses"]} / {r["unobserved"]}</td>')
    page.append('<tr><th scope="row">' + e(LABELS[other]) + '</th>' + "".join(cells) + '</tr>')
page += ['</tbody></table></div><p>Wins / ties / losses / unobserved. Every column retains all nine planned pairs. Each group has a fresh independent reviewer; the complete visual ordering is saved before functional use, then ease and the product to keep are judged through real work.</p>',
    '<p>' + href("arena/transfer-sixth/results.json", "Results and every core observation") + ' · '
    + href("arena/transfer-sixth/identity-reveal.json", "Identity reveal") + ' · '
    + href("arena/transfer-sixth/recompute.py", "Recompute") + '</p></section>']

for task in protocol["tasks"]:
    page += [f'<section id="{task}"><div class="batch-heading"><h2>{e(NAMES[task])}</h2><a href="task-{PUBLIC_TASKS[task]}.html">Original brief</a></div><p>{e(DESCRIPTIONS[task])}</p>',
        '<div class="table-scroll"><table class="batch-table"><thead><tr><th>Condition and first builds</th><th>Fixed checks</th><th>Median elapsed / reported work</th></tr></thead><tbody>']
    for condition in protocol["conditions"]:
        f = results["functions"][task][condition]
        trials = sorted([r for r in identity if r["task"] == task and r["condition"] == condition], key=lambda r: r["repetition"])
        links = " · ".join(f'<a href="./?view=results&amp;run=sixth-{r["id"]}">Trial {r["repetition"]}</a>' for r in trials)
        page.append(f'<tr><th scope="row">{e(LABELS[condition])}<small>{links}</small></th><td>{f["passed"]} / {f["total"]}<small>{f["failed"]} failed · {f["blocked"]} blocked · {f["unobserved"]} unobserved</small></td><td>{duration(f["medianElapsedSeconds"])} elapsed<small>{duration(f["medianWorkingSeconds"])} work · {f["observedTimeCount"]}/3 recorded</small></td></tr>')
    task_pairs = results["preferenceByTask"][task]
    page.append('</tbody></table></div><p>Candidate visual wins vs Oil UI: ' + str(task_pairs["visual"]["oil-ui"]["wins"]) + '/3. Candidate overall wins vs release: ' + str(task_pairs["overall"]["release"]["wins"]) + '/3.</p><p>'
        + ' · '.join(href(f"arena/transfer-sixth/reviews/{task}/group-{rep}/review.md", f"Group {rep} review") for rep in range(1, 4)) + '</p></section>')
    brief = (STUDY / "inputs" / task / "TASK.md").read_text()
    task_page = [head(NAMES[task], DESCRIPTIONS[task], f"task-{PUBLIC_TASKS[task]}.html"),
        '<body><main class="task-brief"><a href="transfer-sixth-study.html">← Sixth study</a><h1>' + e(NAMES[task]) + '</h1><pre lang="en">' + e(brief) + '</pre><div class="links">',
        href(f"arena/transfer-sixth/inputs/{task}/TASK.md", "Original prompt"),
        href(f"arena/transfer-sixth/inputs/{task}", "Complete starting files", tree=True),
        f'<a href="./?view=conditions&amp;task={PUBLIC_TASKS[task]}">Run this task</a></div></main></body></html>']
    (DOCS / f"task-{PUBLIC_TASKS[task]}.html").write_text("\n".join(task_page) + "\n")

page += [
    '<section><h2>Search correction</h2><p>Additional native use found the toolbar Find field could send keystrokes into DOT. The <a href="candidates/sixth-g12-corrected/index.html">corrected Graph Review</a> preserves typing in the search field. Independent review exercised slow and fast typing, six native formats and fresh-browser handoff. <a href="https://github.com/susuky/productive-ui/blob/main/arena/transfer-sixth/follow-up/graph-search/README.md">Original failures, repair and a fresh-directory replay</a> remain available; first-submission scores and judgments are unchanged.</p></section>',
    '<section><h2>Original Share workflow</h2><p>The first two Graphviz review groups interpreted preservation of the original Share flow differently. A separate independent reviewer froze one method before testing all twelve products. The displayed G11 functional results use that uniform adjudication. Original functional judgments and all visual, ease and overall orders remain available unchanged. '
    + href("arena/transfer-sixth/adjudication/G11/METHOD-FROZEN.md", "Fixed method") + ' · '
    + href("arena/transfer-sixth/adjudication/G11/review.md", "All twelve observations") + ' · '
    + href("arena/transfer-sixth/results.json", "Raw and effective results") + '</p></section>',
    '<section><h2>Conditions and evidence</h2><p>This study revisits the second study’s swim-meet, label-sheet and Graphviz task families with fresh isolated builders. The meet input and upstream Graphviz source are retained. The sixth candidate researcher did not read these task inputs; the fixed sixth-study procedures and all first outcomes are preserved.</p><p>Original captures at 1440 × 900, 390 × 640 and 320 × 480 retain the actual product state. The preview states were selected before independent judgments. A blocked state remains a blocked view, with its observation record. All first submissions, actual exports, failures and recovery paths remain available.</p>',
    '<p>The frozen gates require at least 6/9 visual wins against Oil UI, at least 6/9 overall wins against the release and at least 2/3 overall wins within each task. Each core check must match or exceed the release across three attempts; task totals must retain quality. An independent review checks original features, the complete upstream editor and major data loss.</p>',
    '<p>Each development mode uses one of these repeated task families, so results are reported by task. The 900-second working target was soft. Elapsed time uses recorded UTC start and finish; work time uses the builder’s recorded duration. Original delivery notes preserve interruptions and any observed queue time. Actual token use and costs are null, and the 20% token-reduction gate remains unmet.</p>',
    '<p>The complete GraphvizOnline source at ecaf161 was supplied before building, including Ace and its runtime, native graph outputs and licenses. Preserved first products, independent file readers and print evidence can be replayed from the repository. Live Arena previews receive per-run browser storage and indexing metadata during the Pages build. Unchanged Graphviz and Ace browser libraries use a shared local URL; each complete original first submission remains available.</p>',
    '<p>' + href("arena/transfer-sixth/protocol.json", "Frozen protocol") + ' · '
    + href("arena/transfer-sixth/prepare-replay.py", "Prepare a replay") + ' · '
    + href("arena/transfer-sixth/preview-sources.json", "Original preview sources") + ' · '
    + href("arena/transfer-sixth/judging", "Fixed checks and independent readers", tree=True) + '</p></section>',
    '<section><h2>Earlier studies</h2><p><a href="transfer-fifth-study.html">clearance, meters and SVG-Edit</a>, <a href="mature-extension-study.html">Named versions in the complete Markdown Editor</a>, <a href="transfer-fourth-study.html">calibration, check-in and map rounds</a>, <a href="transfer-third-study.html">continue across devices</a>, <a href="transfer-second-study.html">revision and handoff</a>, <a href="transfer-study.html">the first four-condition study</a> and <a href="fourth-study.html">the earlier Anthropic comparison</a> retain their first results.</p></section></main></body></html>']
(DOCS / "transfer-sixth-study.html").write_text("\n".join(page) + "\n")
print(json.dumps(dict(records=len(records), matchedPreviews=len(previews), decision=decision["decision"])))
