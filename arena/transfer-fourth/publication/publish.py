#!/usr/bin/env python3
"""Publish the completed fourth study without modifying its first submissions."""
from collections import Counter
from datetime import datetime, timezone
from html import escape
import json
from pathlib import Path
import shutil
from PIL import Image

PRIVATE = Path(__file__).resolve().parent
ROOT = PRIVATE.parents[2]
STUDY = ROOT / "arena/transfer-fourth"
DOCS = ROOT / "docs/arena"
WEB = "https://github.com/susuky/productive-ui/blob/main/"
RAW = "https://raw.githubusercontent.com/susuky/productive-ui/main/"
NAMES = {"curve-desk": "Calibration Desk", "checkin-desk": "Event Check-in", "map-rounds": "Map Rounds"}
DESCRIPTIONS = {"curve-desk": "Original brief and starting files for calibration curves, residuals, precise sample results and saved work.", "checkin-desk": "Original brief and starting files for improving event check-in, identifying guests, correcting records and handing over the full activity.", "map-rounds": "Original brief and starting files for extending a Leaflet venue map with inspection points, precise coordinates and work handoff."}
LABELS = {"no-skill": "No additional skill", "release": "Productive UI · release", "candidate": "Productive UI · candidate", "oil-ui": "Oil UI"}
SIZES = {"desktop": [1440, 900], "mobile": [390, 640], "short": [320, 480]}
load = lambda p: json.loads(p.read_text())
def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
def pick(obj, *keys):
    return next((obj[k] for k in keys if obj.get(k) is not None), None)

protocol = load(STUDY / "protocol.json")
reviews = {}
for task in protocol["tasks"]:
    for rep in range(1, protocol["attemptsPerTaskCondition"] + 1):
        folder = STUDY / "reviews" / task / f"group-{rep}"
        visual = load(folder / "visual-first.json")
        judgments = load(folder / "first-judgments.json")
        functions = load(folder / "functions.json")
        group = next(g for g in judgments["groups"] if g["group"] == rep)
        reviews[task, rep] = dict(folder=folder, visual=visual, judgments=judgments, group=group, functions=functions)
# These files are produced only after the complete anonymous review and adoption review.
results = load(STUDY / "results.json")
decision = load(STUDY / "decision.json")
identity = load(STUDY / "identity-reveal.json")
assert len(identity) == results["firstSubmissions"] == 36
inputs = load(PRIVATE / "preview-inputs.json")
assert len(inputs) == 216, "Finish the matched preview selection before publication."
preview_index = {}
for item in inputs:
    key = (item["task"], item["repetition"], item["alias"], item["state"], tuple(item["viewport"]))
    assert key not in preview_index, key
    preview_index[key] = item
now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
records, previews = [], []
image_dir = DOCS / "images/transfer-fourth"
image_dir.mkdir(parents=True, exist_ok=True)

for row in identity:
    task, rep, alias, rid = row["task"], row["repetition"], row["alias"], row["id"]
    review = reviews[task, rep]
    product = review["functions"]["products"][alias]
    delivery = load(STUDY / "firsts" / rid / "delivery.json")
    tm = delivery.get("timing", {})
    seconds = delivery.get("observedWorkingSeconds")
    if seconds is None and isinstance(tm, dict):
        seconds = pick(tm, "observedWorkingSeconds", "workingSeconds", "seconds")
    checks = [dict(key=str(c["number"]), name=c.get("check", c.get("name", str(c["number"]))),
                   status=c["status"], detail=c.get("actual", c.get("detail", "")),
                   evidence=c.get("evidence", [])) for c in product["checks"]]
    counts = Counter(c["status"] for c in checks)
    screenshots, active = {}, {}
    for state, out in [("initial", screenshots), ("active", active)]:
        for slot, size in SIZES.items():
            item = preview_index[task, rep, alias, state, tuple(size)]
            original = ROOT / item["original"]
            target = image_dir / f"{rid}-{size[0]}x{size[1]}-{state}.webp"
            with Image.open(original) as im:
                assert list(im.size) == size, original
                im.save(target, "WEBP", lossless=True, method=6)
            out[slot] = str(target.relative_to(DOCS))
            previews.append(dict(id="transfer4-" + rid, alias=alias, state=state, viewport=size,
                                 original=item["original"], published=str(target.relative_to(ROOT)),
                                 conversion="Lossless WebP; original dimensions and pixels retained.",
                                 note=item.get("note", "")))
    source = DOCS / "candidates" / ("transfer4-" + rid)
    if source.exists():
        shutil.rmtree(source)
    shutil.copytree(STUDY / "firsts" / rid / "site", source)
    condition = row["condition"]
    revision = (protocol["release"] if condition == "release" else
                protocol["competitor"]["revision"] if condition == "oil-ui" else
                protocol["candidate"] if condition == "candidate" else None)
    first_url = WEB + str((review["folder"] / "first-judgments.json").relative_to(ROOT))
    visual_url = WEB + str((review["folder"] / "visual-first.json").relative_to(ROOT))
    record = dict(
        kind="agent-evaluation", prompt=f"arena/transfer-fourth/inputs/{task}/TASK.md",
        id="transfer4-" + rid, task=task, entry="index.html", candidate=str(source.relative_to(ROOT)),
        status="completed", cohort="skill-transfer-fourth-2026-12-13", split="unfamiliar-at-first-generation",
        model=protocol["model"], modelSettings=protocol["reasoning"], fixtureRevision="transfer-fourth-inputs-2026-12-13",
        arm="productive-ui" if condition in ["release", "candidate"] else condition,
        armName=LABELS[condition], condition=condition, skillRevision=revision,
        budget=dict(seconds=900, enforced=False, tokens=None), serviceMode="local", services=[],
        tools=["WebCodex ll1", "Node", "Playwright", "Chrome"], repetition=rep,
        generation=dict(seconds=seconds, inputTokens=None, outputTokens=None, totalTokens=None, costUSD=None),
        timing=dict(startedAt=delivery.get("startedAt"), finishedAt=pick(delivery, "endedAt", "completedAt"),
                    builderObservedWorkingSeconds=seconds,
                    method=pick(delivery, "timingBasis", "timeBasis") or "Builder-reported working duration; original UTC timestamps and timing notes are retained.",
                    interventions=delivery.get("interventions"), original=delivery.get("timing")),
        interruptions=delivery.get("interventions", []),
        formatVersion=1, evaluatorRevision="transfer-fourth-" + task + "-v1",
        generatedAt=pick(delivery, "endedAt", "completedAt") or now, published=True,
        environment=review["functions"].get("environment"),
        method=dict(desktop=dict(width=1440, height=900), mobile=dict(width=390, height=640),
                    short=dict(width=320, height=480), protocol="arena/transfer-fourth/protocol.json",
                    states=["initial", "active", "first-received-phone"],
                    review=str(review["folder"].relative_to(ROOT))),
        checks=checks,
        summary=dict(passed=counts["passed"], failed=counts["failed"],
                     unassessed=len(checks)-counts["passed"]-counts["failed"], total=len(checks)),
        observations=dict(additional=product.get("additional", product.get("supplementary", [])), anonymousAlias=alias),
        screenshots=screenshots, activeScreenshots=active,
        visualVotes=[dict(kind="independent-ai-review", model=protocol["model"],
                          reviewedAt=review["judgments"].get("judgedAt"), evidence=first_url, visualEvidence=visual_url,
                          alias=alias, visualOrder=review["visual"]["visualOrder"],
                          easeOrder=review["group"]["easeOrder"], overallOrder=review["group"]["overallOrder"])],
        sourceFiles=sorted(str(p.relative_to(source)) for p in source.rglob("*") if p.is_file()),
        source="candidates/transfer4-" + rid + "/index.html",
        runNotes=WEB + f"arena/transfer-fourth/firsts/{rid}/delivery.json",
        publication=dict(publishedAt=now, method="Original submissions and anonymous judgments are preserved in the repository. Live previews receive per-run storage isolation and indexing metadata.", storage="per-run", deploymentSource=WEB + "scripts/build-pages.py")
    )
    if condition == "candidate":
        record["skillSource"] = WEB + "arena/transfer-fourth/guides/candidate/GUIDE.md"
    elif condition == "release":
        record["skillSource"] = "https://github.com/susuky/productive-ui/blob/" + protocol["release"] + "/skills/productive-ui/SKILL.md"
    elif condition == "oil-ui":
        record["skillSource"] = "https://github.com/oil-oil/oil-ui/tree/" + protocol["competitor"]["revision"]
    if rid == "r12":
        record["followUp"] = dict(
            requiresRepair=True,
            summary="Further testing found missed rapid marker selections and controls exposed before startup completed. A separate preview includes both repairs; original findings and first-submission scores remain available.",
            evidence=WEB + "arena/transfer-fourth/follow-up/r12/README.md",
            correctedSource="candidates/transfer4-r12-corrected/index.html",
            repairEvidence=WEB + "arena/transfer-fourth/follow-up/r12-ready/README.md")
    save(DOCS / "runs" / ("transfer4-" + rid + ".json"), record)
    records.append(record)

save(STUDY / "preview-sources.json", previews)
all_records = [load(p) for p in sorted((DOCS / "runs").glob("*.json"))]
all_records = sorted([r for r in all_records if r.get("published")], key=lambda r: r["id"])
(DOCS / "data.js").write_text("window.ARENA_RESULTS = " + json.dumps(all_records, ensure_ascii=False, indent=2).replace("</script", "<\\/script") + ";\n")

e = escape
page = [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>Calibration, check-in and map rounds · Productive UI Arena</title>',
    '<meta name="description" content="36 first builds across calibration, event check-in and a Leaflet venue map. Anonymous judgments, actual exports and preserved failures.">',
    '<link rel="canonical" href="https://susuky.github.io/productive-ui/arena/transfer-fourth-study.html">',
    '<meta property="og:title" content="Calibration, check-in and map rounds · Productive UI Arena"><meta property="og:description" content="36 first builds with anonymous judgments, actual exports and preserved failures."><meta property="og:url" content="https://susuky.github.io/productive-ui/arena/transfer-fourth-study.html">',
    '<link rel="stylesheet" href="arena.css"><style>.study{max-width:1100px;margin:auto;padding:24px}h1{font-size:clamp(2rem,5vw,3.5rem);line-height:1.1}.study>section{margin:2.5rem 0}.study p{max-width:78ch;line-height:1.6}.table-scroll{overflow-x:auto}.batch-table th,.batch-table td{word-break:normal;overflow-wrap:normal}.batch-table small{display:block;margin-top:.35rem;font-weight:400}.study a{text-underline-offset:.2em}.lead{font-size:1.15rem}.facts{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}@media(max-width:480px){.study{padding:16px}.batch-table th,.batch-table td{padding:10px 8px}}</style></head>',
    '<body><main class="study"><a href="./?view=results">← Arena</a><h1>Calibration, check-in and map rounds</h1>',
    '<p class="lead">Three new tasks, four conditions, three independent first builds each.</p>',
    '<dl class="facts"><div><dt>First builds</dt><dd>36 / 36</dd></div><div><dt>Anonymous comparisons</dt><dd>9 groups</dd></div><div><dt>Model</dt><dd>gpt-6.3-astra · max</dd></div><div><dt>Working target</dt><dd>900 seconds</dd></div></dl>',
    '<section><h2>Release decision</h2><p>' + e(decision["publicSummary"]) + '</p>',
    '<p><a href="' + WEB + 'arena/transfer-fourth/decision.json">Recorded decision</a> · <a href="' + WEB + 'arena/transfer-fourth/adoption-review/review.md">Independent adoption review</a> · <a href="' + WEB + 'arena/transfer-fourth/README.md">Research and observed failures</a></p></section>',
    '<section><h2>Anonymous preference</h2><div class="table-scroll"><table class="batch-table"><thead><tr><th>Candidate vs</th><th>Visual</th><th>Ease</th><th>Overall</th></tr></thead><tbody>'
]
for other in ["oil-ui", "release", "no-skill"]:
    cells = []
    for metric in ["visual", "ease", "overall"]:
        p = results["preference"][metric][other]
        cells.append(f'<td>{p["wins"]} / {p["ties"]} / {p["losses"]}</td>')
    page.append('<tr><th scope="row">' + e(LABELS[other]) + '</th>' + "".join(cells) + '</tr>')
page.extend([
    '<p>Further testing found missed rapid marker selections and controls exposed before startup completed. The <a href="candidates/transfer4-r12-corrected/index.html">corrected map preview</a> includes both repairs. <a href="https://github.com/susuky/productive-ui/blob/main/arena/transfer-fourth/follow-up/r12-ready/README.md">Read the original failures, earlier independent map review and startup repair evidence</a>. First-submission scores and judgments retain their original values.</p>',
    '<p>Each live preview keeps its own browser storage. Import a workspace file to continue existing work in a preview. The <a href="https://github.com/susuky/productive-ui/blob/main/scripts/build-pages.py">Pages build</a> scopes storage to each run and adds indexing metadata; original source files and offline replay inputs remain preserved.</p>',
    '</tbody></table></div><p>Wins / ties / losses. Each column includes all nine planned comparisons. Each anonymous group was judged by a fresh gpt-6.3-astra/max agent. Visual judgments were saved before operational review; ease and the choice of which product to keep followed actual use.</p>',
    '<p><a href="' + RAW + 'arena/transfer-fourth/results.json">Results by task and condition</a> · <a href="' + RAW + 'arena/transfer-fourth/identity-reveal.json">Identity reveal</a> · <a href="' + WEB + 'arena/transfer-fourth/recompute.py">Recompute</a></p></section>'
])
def duration(value):
    return "Not supplied" if value is None else f"{value:.1f} s"
for task in protocol["tasks"]:
    page.append(f'<section id="{task}"><div class="batch-heading"><h2>{e(NAMES[task])}</h2><a href="task-{task}.html">Original brief</a></div>')
    page.append('<div class="table-scroll"><table class="batch-table"><thead><tr><th>Condition and first builds</th><th>Fixed checks</th><th>Median elapsed / reported work</th></tr></thead><tbody>')
    for condition in protocol["conditions"]:
        f = results["functions"][task][condition]
        trials = sorted([r for r in identity if r["task"] == task and r["condition"] == condition], key=lambda r: r["repetition"])
        links = " · ".join(f'<a href="./?view=results&amp;run=transfer4-{r["id"]}">Trial {r["repetition"]}</a>' for r in trials)
        page.append(f'<tr><th scope="row">{e(LABELS[condition])}<small>{links}</small></th><td>{f["passed"]} / {f["total"]}<small>{f["failed"]} failed · {f["unassessed"]} unassessed</small></td><td>{duration(f["medianElapsedSeconds"])} elapsed<small>{duration(f["medianWorkingSeconds"])} work</small><small>{f["observedTimeCount"]}/3 recorded</small></td></tr>')
    reviews_html = " · ".join(f'<a href="{WEB}arena/transfer-fourth/reviews/{task}/group-{rep}/review.md">Group {rep} review</a>' for rep in range(1, 4))
    page.append('</tbody></table></div><p>' + reviews_html + '</p></section>')
    brief = (STUDY / "inputs" / task / "TASK.md").read_text()
    (DOCS / f"task-{task}.html").write_text(
        '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
        f'<title>{e(NAMES[task])} · Productive UI Arena</title><meta name="description" content="{e(DESCRIPTIONS[task])}"><link rel="canonical" href="https://susuky.github.io/productive-ui/arena/task-{task}.html"><meta property="og:title" content="{e(NAMES[task])} · Productive UI Arena"><meta property="og:description" content="{e(DESCRIPTIONS[task])}"><meta property="og:url" content="https://susuky.github.io/productive-ui/arena/task-{task}.html"><link rel="stylesheet" href="arena.css"></head>\n'
        '<body><main class="task-brief"><a href="./?view=results">← Arena results</a>\n'
        f'<h1>{e(NAMES[task])}</h1><pre lang="zh-Hant">{e(brief)}</pre>\n'
        f'<div class="links"><a href="{WEB}arena/transfer-fourth/inputs/{task}/TASK.md">Original prompt</a>'
        f'<a href="https://github.com/susuky/productive-ui/tree/main/arena/transfer-fourth/inputs/{task}">Starting files</a>'
        f'<a href="./?view=conditions&amp;task={task}">Run this task</a></div></main></body></html>\n'
    )
page.extend([
    '<section><h2>Conditions and evidence</h2><p>Every first build remains available, including failures. Five matched sizes cover 1440 × 900, 390 × 844, 320 × 568, 390 × 640 and 320 × 480. Captures preserve the recorded starting state, the same edit and the first received view after a saved workspace opens on a smaller phone. The Original preview sources index maps each preview to its recorded PNG and state.</p>',
    '<p>Each of the twelve checks per task is core. The candidate must match or exceed the formal release’s pass count on every check across three attempts and retain each task’s total. The frozen preference gates require at least six visual wins against Oil UI and six overall wins against the formal release, including one overall win per task.</p>',
    '<p>The 900-second working target was soft. Elapsed time uses recorded UTC start and end; work time is the duration reported by each builder. Both are shown. Original deliveries and execution logs retain timing details, interruptions and recorded waits. Actual tokens and costs are null; the 20% token-reduction gate remains unmet.</p>',
    '<p><a href="' + WEB + 'arena/transfer-fourth/protocol.json">Frozen protocol</a> · <a href="' + WEB + 'arena/transfer-fourth/prepare-replay.py">Prepare a replay</a> · <a href="' + WEB + 'arena/transfer-fourth/preview-sources.json">Original preview sources</a></p></section>',
    '<section><h2>Earlier studies</h2><p><a href="transfer-third-study.html">Continue across devices</a>, <a href="transfer-second-study.html">Revision and handoff</a>, <a href="transfer-study.html">the first four-condition study</a> and <a href="fourth-study.html">the earlier Anthropic comparison</a> keep their original submissions and judgments.</p></section></main></body></html>'
])
(DOCS / "transfer-fourth-study.html").write_text("\n".join(page) + "\n")
print(json.dumps(dict(records=len(records), matchedPreviews=len(previews), decision=decision["decision"])))
