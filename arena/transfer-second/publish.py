#!/usr/bin/env python3
"""Publish preserved second-study submissions after all nine anonymous reviews."""
from collections import Counter
from datetime import datetime, timezone
from html import escape
from pathlib import Path
import json
import shutil
import subprocess
from PIL import Image

ROOT = Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip())
STUDY = ROOT / "arena/transfer-second"
WEB = "https://github.com/susuky/productive-ui/blob/main/"
RAW = "https://raw.githubusercontent.com/susuky/productive-ui/main/"
NAMES = {"heat-sheet": "Heat Sheet", "label-sheet": "Label Sheet", "graph-notes": "Graphviz reading notes"}
LABELS = {"no-skill": "No additional skill", "release": "Productive UI · release", "candidate": "Productive UI · candidate", "oil-ui": "Oil UI"}
load = lambda p: json.loads(p.read_text())
now = datetime.now(timezone.utc).isoformat()

# recompute.py checks that all original decisions exist before loading identities.
computed = json.loads(subprocess.check_output(["python3", str(STUDY / "recompute.py")], text=True))
reported = load(STUDY / "results.json")
decision = load(STUDY / "decision.json")
protocol = load(STUDY / "protocol.json")
identity = load(STUDY / "identity-reveal.json")
assert len(identity) == 36 and computed["anonymousGroups"] == 9
reviews = {}
for task in protocol["tasks"]:
    for rep in range(1, 4):
        folder = STUDY / "reviews" / task / f"group-{rep}"
        visual = load(folder / "visual-first.json")
        first = load(folder / "first-judgments.json")
        functions = load(folder / "functions.json")
        group = next(g for g in first["groups"] if g["group"] == rep)
        assert visual["visualOrder"] == group["visualOrder"], (task, rep, "visual decision changed")
        reviews[task, rep] = dict(folder=folder, visual=visual, first=first, group=group, functions=functions)

def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")

def pick(obj, *names):
    return next((obj[k] for k in names if obj.get(k) is not None), None)

def recorded_elapsed(delivery):
    start = delivery.get("startedAt")
    end = delivery.get("endedAt") or delivery.get("completedAt")
    if not start or not end:
        return None
    return (datetime.fromisoformat(end.replace("Z", "+00:00")) - datetime.fromisoformat(start.replace("Z", "+00:00"))).total_seconds()

def source_image(folder, alias, size, state):
    wh = f"{size[0]}x{size[1]}"
    names = ["initial", "start"] if state == "initial" else ["edited", "committed", "modified", "changed", "result"]
    def references(value):
        if isinstance(value, str):
            yield value
        elif isinstance(value, dict):
            for child in value.values():
                yield from references(child)
        elif isinstance(value, list):
            for child in value:
                yield from references(child)
    # The reviewer may have corrected a capture adapter before freezing the
    # visual decision. Publish that decision's cited image, keeping prior
    # adapter attempts in the evidence directory.
    visual = load(folder / "visual-first.json")
    options = []
    for ref in references(visual.get("evidence", [])):
        path = folder / ref
        if alias in ref and wh in ref and path.suffix == ".png":
            if any(path.stem == name or path.stem.endswith("-" + name) for name in names):
                options.append(path)
    for name in names:
        options.extend([
            folder / "views" / f"{alias}-{wh}-{name}.png",
            folder / "first" / f"{alias}-{wh}-{name}.png",
            folder / "visual" / f"{alias}-{wh}" / f"{name}.png",
            folder / alias / f"{wh}-{name}.png",
            folder / alias / wh / f"{name}.png",
            folder / "visual" / alias / f"{wh}-{name}.png",
            folder / "visual" / f"{alias}-{wh}-{name}.png",
        ])
    found = next((p for p in options if p.is_file()), None)
    if found is None:
        raise FileNotFoundError(f"Select original visual-first capture for {alias} {wh} {state} in {folder}")
    return found

previews, records = [], []
for row in identity:
    task, rep, alias, run = row["task"], row["repetition"], row["alias"], row["id"]
    review = reviews[task, rep]
    delivery = load(STUDY / "firsts" / run / "delivery.json")
    product = review["functions"]["products"][alias]
    run_id = "transfer2-" + run
    source = ROOT / "docs/arena/candidates" / run_id
    if not source.exists():
        shutil.copytree(STUDY / "firsts" / run / "site", source)
    shots, active = {}, {}
    for name, size in [("desktop", [1440, 900]), ("mobile", [390, 640]), ("short", [320, 480])]:
        for state, target in [("initial", shots), ("active", active)]:
            original = source_image(review["folder"], alias, size, state)
            out = ROOT / "docs/arena/images/transfer-second" / f"{run}-{size[0]}x{size[1]}-{state}.webp"
            out.parent.mkdir(parents=True, exist_ok=True)
            with Image.open(original) as image:
                assert image.size == tuple(size), (original, image.size, size)
                image.save(out, "WEBP", lossless=True, method=6)
            target[name] = str(out.relative_to(ROOT / "docs/arena"))
            previews.append(dict(id=run_id, alias=alias, state=state, viewport=size,
                                 original=str(original.relative_to(ROOT)),
                                 published=str(out.relative_to(ROOT)),
                                 conversion="Lossless WebP; original dimensions and pixels retained."))
    checks = [
        dict(key=str(c["number"]), name=c.get("check", c.get("name", str(c["number"]))),
             status=c["status"], detail=c.get("actual", c.get("detail", "")),
             evidence=c.get("evidence", []))
        for c in product["checks"]
    ]
    count = Counter(c["status"] for c in checks)
    seconds = delivery.get("observedWorkingSeconds")
    if seconds is None and isinstance(delivery.get("timing"), dict):
        seconds = pick(delivery["timing"], "observedWorkingSeconds", "workingSeconds", "seconds")
    condition = row["condition"]
    revision = protocol["release"] if condition == "release" else protocol["competitor"]["revision"] if condition == "oil-ui" else protocol["candidate"] if condition == "candidate" else None
    record = {
        "kind": "agent-evaluation", "id": run_id, "task": task,
        "prompt": "arena/transfer-second/inputs/" + task + "/TASK.md",
        "entry": "index.html", "candidate": str(source.relative_to(ROOT)), "status": "completed",
        "cohort": "skill-transfer-second-2026-12", "split": "unfamiliar-at-first-generation",
        "model": protocol["model"], "modelSettings": protocol["reasoning"],
        "fixtureRevision": "transfer-second-inputs-2026-12-12",
        "arm": "productive-ui" if condition in ["release", "candidate"] else condition,
        "armName": LABELS[condition], "condition": condition, "skillRevision": revision,
        "budget": {"seconds": 600, "enforced": False, "tokens": None},
        "serviceMode": "local", "services": [], "tools": ["WebCodex ll1", "Node", "Playwright", "Chrome"],
        "repetition": rep,
        "generation": {"seconds": seconds, "inputTokens": None, "outputTokens": None, "totalTokens": None, "costUSD": None},
        "timing": {"startedAt": pick(delivery, "startedAt", "start"),
                   "finishedAt": pick(delivery, "endedAt", "completedAt", "end"),
                   "elapsedSeconds": recorded_elapsed(delivery),
                   "builderObservedWorkingSeconds": seconds,
                   "method": pick(delivery, "timingBasis", "timeBasis") or "Builder-recorded wall clock; see original delivery.",
                   "interventions": delivery.get("interventions"), "interruptions": delivery.get("interruptions")},
        "formatVersion": 1, "evaluatorRevision": "transfer-second-" + task + "-v1",
        "generatedAt": pick(delivery, "endedAt", "completedAt", "end") or now, "published": True,
        "method": {"desktop": {"width": 1440, "height": 900}, "mobile": {"width": 390, "height": 640},
                   "short": {"width": 320, "height": 480}, "protocol": "arena/transfer-second/protocol.json",
                   "states": ["initial", "active"], "review": str(review["folder"].relative_to(ROOT))},
        "checks": checks,
        "summary": {"passed": count["passed"], "failed": count["failed"],
                    "unassessed": len(checks) - count["passed"] - count["failed"], "total": len(checks)},
        "observations": {"anonymousAlias": alias, "additional": product.get("additional", product.get("supplementary", []))},
        "screenshots": shots, "activeScreenshots": active,
        "visualVotes": [{"kind": "independent-ai-review", "model": protocol["model"],
                         "reviewedAt": review["visual"].get("judgedAt"),
                         "evidence": WEB + str((review["folder"] / "visual-first.json").relative_to(ROOT)),
                         "alias": alias, "visualOrder": review["visual"]["visualOrder"],
                         "easeOrder": review["group"]["easeOrder"], "overallOrder": review["group"]["overallOrder"]}],
        "sourceFiles": sorted(str(p.relative_to(source)) for p in source.rglob("*") if p.is_file()),
        "source": "candidates/" + run_id + "/index.html",
        "runNotes": WEB + "arena/transfer-second/firsts/" + run + "/delivery.json",
        "publication": {"publishedAt": now, "method": "Frozen first submission and original anonymous judgments; no product edits."},
    }
    if condition in ["release", "candidate"]:
        record["skillSource"] = WEB + "arena/transfer-second/guides/" + condition + "/GUIDE.md"
    elif condition == "oil-ui":
        record["skillSource"] = "https://github.com/oil-oil/oil-ui/tree/" + revision
    save(ROOT / "docs/arena/runs" / (run_id + ".json"), record)
    records.append(record)
save(STUDY / "preview-sources.json", previews)
all_records = [load(p) for p in sorted((ROOT / "docs/arena/runs").glob("*.json"))]
all_records = sorted([r for r in all_records if r.get("published")], key=lambda r: r["id"])
(ROOT / "docs/arena/data.js").write_text("window.ARENA_RESULTS = " + json.dumps(all_records, ensure_ascii=False, indent=2).replace("</script", "<\\/script") + ";\n")

e = escape
style = ".study{max-width:1100px;margin:auto;padding:24px}h1{font-size:clamp(2rem,5vw,3.5rem);line-height:1.1}.study>section{margin:2.5rem 0}.study p{max-width:78ch;line-height:1.6}.table-scroll{overflow-x:auto}.batch-table th,.batch-table td{word-break:normal;overflow-wrap:normal}.batch-table small{display:block;margin-top:.35rem;font-weight:400}.study a{text-underline-offset:.2em}.lead{font-size:1.15rem}.facts{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}@media(max-width:480px){.study{padding:16px}.batch-table th,.batch-table td{padding:10px 8px}}"
url = "https://susuky.github.io/productive-ui/arena/transfer-second-study.html"
html = ['<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
        '<title>Revision and handoff · Productive UI Arena</title>',
        '<meta name="description" content="36 first builds across swim meet seeding, label sheets and Graphviz notes. Anonymous reviews, real exports and preserved failures.">',
        '<link rel="canonical" href="' + url + '"><meta property="og:title" content="Revision and handoff · Productive UI Arena"><meta property="og:url" content="' + url + '">',
        '<link rel="stylesheet" href="arena.css"><style>' + style + '</style></head>',
        '<body><main class="study"><a href="./?view=results">← Arena</a><h1>Revise, check, carry on</h1>',
        '<p class="lead">Three new tasks, four conditions, three independent first builds each.</p>',
        '<dl class="facts"><div><dt>First builds</dt><dd>36 / 36</dd></div><div><dt>Anonymous comparisons</dt><dd>9 groups</dd></div><div><dt>Model</dt><dd>gpt-6.3-astra · max</dd></div><div><dt>Working target</dt><dd>600 seconds</dd></div></dl>',
        '<section><h2>Release decision</h2><p>' + e(decision["publicSummary"]) + '</p>',
        '<p><a href="' + WEB + 'arena/transfer-second/decision.json">Recorded decision</a> · <a href="' + WEB + 'arena/transfer-second/README.md">Research and observed failures</a></p></section>',
        '<section><h2>Anonymous preference</h2><div class="table-scroll"><table class="batch-table"><thead><tr><th>Candidate compared with</th><th>Visual</th><th>Ease</th><th>Continue tomorrow</th></tr></thead><tbody>']
for other in ["oil-ui", "release", "no-skill"]:
    cells = []
    for metric in ["visual", "ease", "overall"]:
        p = reported["preference"][metric][other]
        cells.append(f'<td>{p["wins"]} / {p["ties"]} / {p["losses"]}</td>')
    html.append('<tr><th scope="row">' + e(LABELS[other]) + '</th>' + "".join(cells) + '</tr>')
html += ['</tbody></table></div><p>Wins / ties / losses. Each column includes all nine planned comparisons. Each reviewer saved visual preference before operational review; ease and the choice of which product to keep followed actual use.</p>',
         '<p><a href="' + RAW + 'arena/transfer-second/results.json">Results by task and condition</a> · <a href="' + RAW + 'arena/transfer-second/identity-reveal.json">Identity reveal</a> · <a href="' + WEB + 'arena/transfer-second/recompute.py">Recompute</a></p></section>']
for task in protocol["tasks"]:
    html += ['<section id="' + task + '"><div class="batch-heading"><h2>' + NAMES[task] + '</h2><a href="task-' + task + '.html">Original brief</a></div>',
             '<div class="table-scroll"><table class="batch-table"><thead><tr><th>Condition and first builds</th><th>Fixed checks</th><th>Median elapsed / work</th></tr></thead><tbody>']
    for condition in protocol["conditions"]:
        c = reported["functions"][task][condition]
        links = ' · '.join('<a href="./?view=results&amp;run=transfer2-' + run + '">Trial ' + str(i + 1) + '</a>' for i, run in enumerate(c["runs"]))
        elapsed = "Unavailable" if c["medianElapsedSeconds"] is None else f'{c["medianElapsedSeconds"]:.1f} s elapsed'
        work = "Unavailable" if c["medianWorkingSeconds"] is None else f'{c["medianWorkingSeconds"]:.1f} s work'
        med = elapsed + '<small>' + work + '</small>'
        html.append('<tr><th scope="row">' + e(LABELS[condition]) + '<small>' + links + '</small></th><td>' + f'{c["passed"]} / {c["total"]}' + '<small>' + f'{c["failed"]} failed · {c["unassessed"]} unassessed' + '</small></td><td>' + med + '<small>' + str(c["observedTimeCount"]) + '/3 recorded</small></td></tr>')
    html += ['</tbody></table></div><p>' + ' · '.join('<a href="' + WEB + 'arena/transfer-second/reviews/' + task + '/group-' + str(rep) + '/review.md">Group ' + str(rep) + ' review</a>' for rep in range(1, 4)) + '</p></section>']
html += ['<section><h2>Conditions and evidence</h2><p>Every first build remains available, including failures. Five matched sizes cover 1440 × 900, 390 × 844, 320 × 568, 390 × 640 and 320 × 480. Captures preserve the initial view and the position immediately after the same edit.</p>',
         '<p>The 600-second working target was soft. Elapsed time uses the recorded UTC start and end. Work time is the builder’s reported duration after recorded Host delays; refusal-to-retry intervals can include retry preparation. Original intervals and coordination messages remain in the records. Host token and cost values are null; the 20% token-reduction gate remains unmet.</p>',
         '<p>Label Sheet check 4 requires direct and precise manipulation. The supplied tool already had drag movement and numerical resizing; direct corner resizing was an additional frozen requirement. Separate outcomes and the review-time clarification are preserved.</p>',
         '<p><a href="' + WEB + 'arena/transfer-second/protocol.json">Frozen protocol</a> · <a href="' + WEB + 'arena/transfer-second/criterion-clarification.json">Criterion clarification</a> · <a href="' + WEB + 'arena/transfer-second/prepare-replay.py">Prepare a replay</a> · <a href="' + WEB + 'arena/transfer-second/host-capacity.json">Host timing</a></p></section>',
         '<section><h2>Earlier studies</h2><p><a href="transfer-study.html">The first four-condition study</a> and <a href="fourth-study.html">the earlier Anthropic comparison</a> keep their original submissions and judgments.</p></section></main></body></html>']
(ROOT / "docs/arena/transfer-second-study.html").write_text("\n".join(html) + "\n")
print(json.dumps(dict(firstSubmissions=len(records), previews=len(previews),
                      previewBytes=sum((ROOT / p["published"]).stat().st_size for p in previews))))
