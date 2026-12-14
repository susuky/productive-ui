#!/usr/bin/env python3
"""Publish all frozen seventh-study firsts and anonymous judgments after review."""
from collections import Counter
from datetime import datetime, timezone
from html import escape as e
from pathlib import Path
import json
import shutil
from PIL import Image

HERE = Path(__file__).resolve().parent
STUDY = HERE.parent
ROOT = STUDY.parents[1]
DOCS = ROOT / "docs/arena"
WEB = "https://github.com/susuky/productive-ui/blob/main/"
TREE = "https://github.com/susuky/productive-ui/tree/main/"
NAMES = {"payment-match": "Receipt Match", "sound-regions": "Field Notes", "image-compare": "Image Compare"}
DESCRIPTIONS = {
    "payment-match": "Allocate receipt amounts to invoices, correct a match and continue from an editable handoff.",
    "sound-regions": "Improve an existing recording tool with waveform selection, exact region edits, drafts and native file continuity.",
    "image-compare": "Add pinned before-and-after comparison to the complete miniPaint editor while preserving layers and native files."
}
PUBLIC_TASKS = {name: "seventh-" + name for name in NAMES}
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
def order(value):
    return value["order"] if isinstance(value, dict) else value

reviews = {}
titles = {}
for task in protocol["tasks"]:
    fixed = load(STUDY / "judging" / task / "checks.json")
    for check in fixed["checks"] if isinstance(fixed, dict) else fixed:
        titles[check["id"]] = check["title"]
    for rep in range(1, 4):
        folder = STUDY / "reviews" / task / f"group-{rep}"
        reviews[task, rep] = {
            "folder": folder, "visual": load(folder / "visual.json"),
            "ranks": load(folder / "rankings.json"), "results": load(folder / "results.json")
        }


records, previews = [], []
now = datetime.now(timezone.utc).isoformat()
image_dir = DOCS / "images/transfer-seventh"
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
        observed_check = dict(key=c["id"], name=c["id"] + " · " + titles[c["id"]],
            status={"pass": "passed", "fail": "failed"}.get(effective["status"], effective["status"]),
            observation=effective.get("observation", ""), evidence=effective.get("evidence", []),
            detail=("With Bell filtered, selecting R03 showed its times on both rows. Clearing the filter restored R02. Both saved files held the correct times." if rid=="h08" and c["id"]=="SR02" else ""),
            source=WEB + "arena/transfer-seventh/" + effective["source"])
        checks.append(observed_check)
    counts = Counter(c["status"] for c in checks)
    shots = {"initial": {}, "active": {}}
    blocked_previews = []
    for state in shots:
        for slot, size in SIZES.items():
            folder = STUDY / "visual" / task / alias / ("x".join(map(str, size)))
            original = folder / selection["tasks"][task][state]
            note = ""
            if not original.is_file():
                original = folder / "first-blocked.png"
                assert original.is_file(), (rid, size, state, "Preserve the actual blocked view before publication.")
                note = "Step 5 blocked. The End field kept 10670 after Select All and Backspace. The reviewer continued from the waveform."
                blocked_previews.append(dict(step=5, state=state, viewport=size, note=note,
                    source=WEB + str((folder / "observed.json").relative_to(ROOT))))
            target = image_dir / f"{rid}-{size[0]}x{size[1]}-{state}.webp"
            with Image.open(original) as im:
                assert list(im.size) == size, original
                im.save(target, "WEBP", lossless=True, method=6)
            shots[state][slot] = str(target.relative_to(DOCS))
            previews.append(dict(id="seventh-" + rid, alias=alias, task=task, repetition=rep,
                state=state, viewport=size, original=str(original.relative_to(ROOT)),
                published=str(target.relative_to(ROOT)), note=note,
                conversion="Lossless WebP; original dimensions and pixels retained."))

    source = DOCS / "candidates" / ("seventh-" + rid)
    if source.exists():
        shutil.rmtree(source)
    original_site = STUDY / "firsts" / rid / "site"
    shutil.copytree(original_site, source)
    shared_assets = None
    license_files = ["LICENSE-Productive-UI.txt"]
    shutil.copy2(ROOT / "LICENSE", source / license_files[0])
    licenses = [{"name": "Productive UI contributions", "spdx": "MIT", "source": WEB + "LICENSE"}]
    if task == "image-compare":
        assert (source / "MIT-LICENSE.txt").is_file()
        notices = sorted(str(p.relative_to(source)) for p in (source / "dist").glob("*.LICENSE.txt"))
        licenses.append({"name": "miniPaint", "spdx": "MIT",
                         "source": WEB + f"arena/transfer-seventh/firsts/{rid}/site/MIT-LICENSE.txt", "bundledNotices": notices})
    condition = row["condition"]
    revision = protocol["release"] if condition == "release" else protocol["candidate"] if condition == "candidate" else protocol["competitor"]["revision"] if condition == "oil-ui" else None
    folder = str(review["folder"].relative_to(ROOT))
    observed = timing[rid]
    record = dict(
        kind="agent-evaluation", id="seventh-" + rid, task=PUBLIC_TASKS[task], studyTask=task, entry="index.html",
        prompt=f"arena/transfer-seventh/inputs/{task}/TASK.md", candidate=str(source.relative_to(ROOT)),
        status="completed", cohort="skill-transfer-seventh-2026-12-14", split="repeat",
        model=protocol["model"], modelSettings=protocol["reasoning"],
        fixtureRevision="transfer-seventh-inputs-2026-12-14",
        arm="productive-ui" if condition in ["release", "candidate"] else condition,
        armName=LABELS[condition], condition=condition, skillRevision=revision,
        budget=dict(seconds=900, enforced=False, tokens=None), serviceMode="local", services=[],
        tools=["WebCodex ll1", "Node", "Playwright", "Chrome"], repetition=rep,
        generation=dict(seconds=observed["workingSeconds"], inputTokens=None, outputTokens=None, totalTokens=None, costUSD=None),
        timing=dict(**observed, method=pick(delivery, "timingBasis", "timeBasis") or "Builder-recorded UTC and observed working duration; original delivery retained."),
        interruptions=delivery.get("interventions", []), formatVersion=1,
        evaluatorRevision="transfer-seventh-" + task + "-v1",
        generatedAt=pick(delivery, "endedAt", "completedAt") or now, published=True,
        environment=review["results"].get("environment"),
        method=dict(desktop=dict(width=1440, height=900), mobile=dict(width=390, height=640),
                    short=dict(width=320, height=480), protocol="arena/transfer-seventh/protocol.json",
                    states=protocol["review"]["states"][task], review=folder),
        checks=checks, licenses=licenses,
        summary=dict(passed=counts["passed"], failed=counts["failed"],
                     unassessed=len(checks)-counts["passed"]-counts["failed"], total=len(checks)),
        observations=dict(anonymousAlias=alias, blockedPreviews=blocked_previews, firstFailures=product.get("firstFailures", []),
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
        visualVotes=[dict(kind="independent-ai-review", model=(review["results"].get("environment") or {}).get("model"), requestedModel=protocol["model"],
                         reviewedAt=pick(review["ranks"], "judgedAt", "utc", "savedAt"),
                         evidence=WEB + folder + "/rankings.json", visualEvidence=WEB + folder + "/visual.json",
                         alias=alias, visualOrder=order(review["visual"]), easeOrder=order(review["ranks"]["ease"]),
                         overallOrder=order(review["ranks"]["overall"]))],
        sourceFiles=sorted(str(p.relative_to(source)) for p in source.rglob("*") if p.is_file()),
        source="candidates/seventh-" + rid + "/index.html",
        runNotes=WEB + f"arena/transfer-seventh/firsts/{rid}/delivery.json",
        publication=dict(publishedAt=now, method="First submissions, matched captures and independent judgments are retained. Pages scopes browser storage per preview and adds indexing metadata.",
                         storage="per-run", deploymentSource=WEB + "scripts/build-pages.py",
                         addedLicenseFiles=license_files,
                         preservedOriginal=TREE + f"arena/transfer-seventh/firsts/{rid}/site",
                         developmentFixturesInOriginal=[], sharedAssets=shared_assets))
    if task == "image-compare":
        record["upstreamSource"] = TREE + f"arena/transfer-seventh/firsts/{rid}/site"
    if condition == "candidate":
        record["skillSource"] = WEB + "arena/transfer-seventh/guides/candidate/GUIDE.md"
    elif condition == "release":
        record["skillSource"] = WEB + "arena/transfer-seventh/guides/release/GUIDE.md"
    elif condition == "oil-ui":
        record["skillSource"] = WEB + "arena/transfer-seventh/guides/oil-ui/GUIDE.md"
    save(DOCS / "runs" / ("seventh-" + rid + ".json"), record)
    records.append(record)

save(STUDY / "preview-sources.json", previews)
assert len(previews) == 216
all_records = sorted([load(p) for p in (DOCS / "runs").glob("*.json") if load(p).get("published")], key=lambda r: r["id"])
(DOCS / "data.js").write_text("window.ARENA_RESULTS = " + json.dumps(all_records, ensure_ascii=False, separators=(",", ":")).replace("</script", "<\\/script") + ";\n")

def head(title, description, file):
    url = "https://susuky.github.io/productive-ui/arena/" + file
    return ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            + '<title>' + e(title) + ' · Productive UI Arena</title><meta name="description" content="' + e(description) + '">'
            + '<link rel="canonical" href="' + url + '"><meta property="og:title" content="' + e(title) + ' · Productive UI Arena">'
            + '<meta property="og:description" content="' + e(description) + '"><meta property="og:url" content="' + url + '">'
            + '<link rel="stylesheet" href="arena.css"><style>.study{max-width:1100px;margin:auto;padding:24px}h1{font-size:clamp(2rem,5vw,3.5rem);line-height:1.1}.study>section{margin:2.5rem 0}.study p{max-width:78ch;line-height:1.6}.table-scroll{overflow-x:auto}.study .batch-table{table-layout:auto}.study .batch-table th:first-child{width:auto}.study .batch-table td,.study .batch-table th{vertical-align:middle;word-break:normal;overflow-wrap:normal}.study td{padding:10px 8px}.study .batch-table td{font-variant-numeric:tabular-nums}.study .batch-table small{line-height:1.4}.study .facts dd{overflow-wrap:anywhere}.study code{overflow-wrap:anywhere}.batch-table small{display:block;margin-top:.35rem;font-weight:400}.study a{text-underline-offset:.2em}.lead{font-size:1.15rem}.facts{grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}@media(max-width:480px){.study{padding:16px}.batch-table th,.batch-table td{padding:10px 8px}}</style></head>')

page = [head("Receipts, recording regions and the complete miniPaint editor", "36 first builds, nine anonymous comparisons, actual files, 432 fixed core checks and 720 designated viewport observations.", "transfer-seventh-study.html"),
    '<body><main class="study"><a href="./?view=results">← Arena</a><h1>Receipts, recording regions and the complete miniPaint editor</h1>',
    '<p class="lead">Build a new product, improve an existing workflow and extend a complete mature editor. Four conditions, three attempts per task.</p>',
    '<dl class="facts"><div><dt>First builds</dt><dd>36 / 36</dd></div><div><dt>Anonymous comparisons</dt><dd>9 groups</dd></div><div><dt>Requested model</dt><dd>gpt-6.3-astra · max</dd></div><div><dt>Working target</dt><dd>900 seconds</dd></div></dl>',
    '<section><h2>Release decision</h2><p>' + e(decision["publicSummary"]) + '</p><p>'
    + href("arena/transfer-seventh/decision.json", "Recorded decision") + ' · '
    + href("arena/transfer-seventh/adoption-review/review.md", "Independent adoption review") + ' · '
    + href("arena/transfer-seventh/README.md", "Research and observed failures") + '</p></section>',
    '<section><h2>What made a difference</h2><p>In all six groups that preferred the release for continued work, reviewers also found it easier to use. In three of those groups they preferred the candidate’s appearance. Both passed 108 of 108 core checks.</p>',
    '<p>Keeping a filter helped the next editor find two Bell recordings together. On a ledger, two retained filters hid the next client. In miniPaint, a familiar Save As command could carry both the original artwork and the split position.</p></section>',
    '<section><h2>Anonymous preference</h2><div class="table-scroll"><table class="batch-table"><thead><tr><th>Candidate vs</th><th>Visual</th><th>Ease</th><th>Overall</th></tr></thead><tbody>']
for other in ["oil-ui", "release", "no-skill"]:
    cells = []
    for metric in ["visual", "ease", "overall"]:
        r = results["preference"][metric][other]
        cells.append(f'<td>{r["wins"]} / {r["ties"]} / {r["losses"]} / {r["unobserved"]}</td>')
    page.append('<tr><th scope="row">' + e(LABELS[other]) + '</th>' + "".join(cells) + '</tr>')
page += ['</tbody></table></div><p>Wins / ties / losses / unobserved. Every column retains all nine planned pairs. Each group had a fresh independent reviewer. Reviewers saved their visual rankings first, then judged ease of use and which product to keep after doing the work.</p>',
    '<p>' + href("arena/transfer-seventh/results.json", "Results and every core observation") + ' · '
    + href("arena/transfer-seventh/identity-reveal.json", "Identity reveal") + ' · '
    + href("arena/transfer-seventh/recompute.py", "Recompute") + '</p></section>']

for task in protocol["tasks"]:
    page += [f'<section id="{task}"><div class="batch-heading"><h2>{e(NAMES[task])}</h2><a href="task-{PUBLIC_TASKS[task]}.html">Original brief</a></div><p>{e(DESCRIPTIONS[task])}</p>',
        '<div class="table-scroll"><table class="batch-table"><thead><tr><th>Condition and first builds</th><th>Fixed checks</th><th>Median elapsed / reported work</th></tr></thead><tbody>']
    for condition in protocol["conditions"]:
        f = results["functions"][task][condition]
        trials = sorted([r for r in identity if r["task"] == task and r["condition"] == condition], key=lambda r: r["repetition"])
        links = " · ".join(f'<a href="./?view=results&amp;run=seventh-{r["id"]}">Trial {r["repetition"]}</a>' for r in trials)
        page.append(f'<tr><th scope="row">{e(LABELS[condition])}<small>{links}</small></th><td>{f["passed"]} / {f["total"]}<small>{f["failed"]} failed · {f["blocked"]} blocked · {f["unobserved"]} unobserved</small></td><td>{duration(f["medianElapsedSeconds"])} elapsed<small>{duration(f["medianWorkingSeconds"])} work · {f["observedTimeCount"]}/3 recorded</small></td></tr>')
    task_pairs = results["preferenceByTask"][task]
    page.append('</tbody></table></div><p>Candidate visual wins against Oil UI were ' + str(task_pairs["visual"]["oil-ui"]["wins"]) + '/3. Overall wins against the release were ' + str(task_pairs["overall"]["release"]["wins"]) + '/3.</p><p>'
        + ' · '.join(href(f"arena/transfer-seventh/reviews/{task}/group-{rep}/review.md", f"Group {rep} review") for rep in range(1, 4)) + '</p></section>')
    brief = (STUDY / "inputs" / task / "TASK.md").read_text()
    task_page = [head(NAMES[task], DESCRIPTIONS[task], f"task-{PUBLIC_TASKS[task]}.html"),
        '<body><main class="task-brief"><a href="transfer-seventh-study.html">← Seventh study</a><h1>' + e(NAMES[task]) + '</h1><pre lang="en">' + e(brief) + '</pre><div class="links">',
        href(f"arena/transfer-seventh/inputs/{task}/TASK.md", "Original prompt"),
        href(f"arena/transfer-seventh/inputs/{task}", "Complete starting files", tree=True),
        f'<a href="./?view=conditions&amp;task={PUBLIC_TASKS[task]}">Run this task</a></div></main></body></html>']
    (DOCS / f"task-{PUBLIC_TASKS[task]}.html").write_text("\n".join(task_page) + "\n")

page += [
    '<section><h2>Failures and recovery</h2><p>431 of 432 core checks and 719 of 720 designated viewport observations passed. The single failure was <a href="./?view=results&amp;run=seventh-h08">Oil UI’s first recording tool</a>. On desktop, filtering for Bell and selecting R03 showed its times on both rows. Clearing the filter restored the correct times. The downloaded files retained both original regions.</p>',
    '<p>In a separate visual step, <a href="./?view=results&amp;run=seventh-h32">the candidate’s third recording tool</a> kept 10670 in the End field after Select All and Backspace at 320 × 480. The catalog retains that blocked view. The reviewer continued from the waveform. The designated phone check followed a different edit and passed.</p></section>',
    '<section><h2>Conditions and evidence</h2><p>All builders were assigned the same model, reasoning setting, inputs for their task, tools and working target. The candidate was fixed before building started. One recording reviewer reported GPT-6 with no reasoning setting. The host provided no per-run model receipts. Review positions were assigned in advance. The candidate followed the release in seven of nine groups. Each type of development used one domain.</p>',
    '<p>Reviewers inspected the matched stages at 1440 × 900, 390 × 640 and 320 × 480 before saving a complete visual ordering. Hands-on use determined ease and overall preference. Actual downloaded JSON, CSV and original-sized PNG outputs are read independently, reopened and edited in receiving environments.</p>',
    '<p>The fixed denominator is 432 product-core records. Every image-editor core runs at all three viewports. The other tasks use desktop for ten cores and full 390/320 workflows for the last two, for 720 designated viewport observations. Failed, blocked and unobserved outcomes are preserved separately.</p>',
    '<p>The catalog uses the initial and final continued-work frames. Of 540 planned captures, 539 reached the intended state and one shows the blocked step. This display selection was fixed after group 1 judgments. Reviewers used the full sequences. All original stages, first attempts, waits, blocked views and native downloads remain available.</p>',
    '<p>The frozen gates require at least 6/9 visual wins against Oil UI, at least 6/9 overall wins against the release and at least 2/3 overall wins in each task. Every core check must match or exceed the release across three attempts. Independent adoption review checks complete original features and any major data loss.</p>',
    '<p>Elapsed time uses recorded UTC start and finish. Work time uses the builder’s reported duration with only observed queue time deducted. Actual token use and costs are null. The 20% token-reduction goal remains unmet. Both first builds that exceeded 900 seconds are included.</p>',
    '<p>The complete miniPaint source at <code>586e07065b06894077c3474466dc7f46a28af6c6</code> was supplied before building, including its committed distribution, assets and license. Complete first products and original inputs remain available. Live Arena previews receive per-run browser storage and indexing metadata during the Pages build.</p>',
    '<p>' + href("arena/transfer-seventh/protocol.json", "Frozen protocol") + ' · '
    + href("arena/transfer-seventh/prepare-replay.py", "Prepare a replay") + ' · '
    + href("arena/transfer-seventh/preview-sources.json", "Original preview sources") + ' · '
    + href("arena/transfer-seventh/guides", "Frozen guides and licenses", tree=True) + ' · '
    + href("arena/transfer-seventh/firsts", "First builds and source", tree=True) + ' · '
    + href("arena/transfer-seventh/inputs/image-compare/product/MIT-LICENSE.txt", "miniPaint license") + ' · '
    + href("arena/transfer-seventh/judging", "Fixed checks and independent readers", tree=True) + '</p></section>',
    '<section><h2>Earlier studies</h2><p><a href="transfer-sixth-study.html">Swim heats, label sheets and GraphvizOnline</a>, <a href="transfer-fifth-study.html">Clearance, meters and SVG-Edit</a>, <a href="mature-extension-study.html">Named versions in the complete Markdown Editor</a>, <a href="transfer-fourth-study.html">Calibration, check-in and map rounds</a>, <a href="transfer-third-study.html">Continue across devices</a>, <a href="transfer-second-study.html">Revision and handoff</a>, <a href="transfer-study.html">The first four-condition study</a> and <a href="fourth-study.html">The earlier Anthropic comparison</a> retain their first results.</p></section></main></body></html>']
(DOCS / "transfer-seventh-study.html").write_text("\n".join(page) + "\n")
print(json.dumps(dict(records=len(records), matchedPreviews=len(previews), decision=decision["decision"])))
