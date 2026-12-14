#!/usr/bin/env python3
"""Publish all frozen ninth-study firsts and anonymous judgments after review."""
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
NAMES = {"warp": "Warp Planner", "translate": "Gallery Translation Review", "svg": "ASCIIFlow SVG"}
DESCRIPTIONS = {
    "warp": "Design winding stripes, compute yarn requirements and continue an editable studio plan.",
    "translate": "Review museum translations by keyboard or touch and deliver usable visitor language packs.",
    "svg": "Preview and download selectable-text SVG from the complete ASCIIFlow editor while preserving native drawing and sharing."
}
PUBLIC_TASKS = {name: "ninth-" + name for name in NAMES}
LABELS = {"no-skill": "No additional skill", "release": "Productive UI · release", "candidate": "Productive UI · candidate", "oil-ui": "Oil UI"}
SIZES = {"desktop": [1440, 900], "mobile": [390, 640], "short": [320, 480]}
load = lambda p: json.loads(p.read_text())
def save(p, value):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")
def pick(d, *keys):
    return next((d[k] for k in keys if d.get(k) is not None), None)
NOTE_PARTS = ("failure", "attempt", "recover", "correction", "interrupt", "unfinished", "limitation", "instrument")
def note_fields(value):
    return {key: data for key, data in value.items()
            if any(part in key.lower() for part in NOTE_PARTS)
            and data is not None and data != [] and data != {} and data != ""}
def history_fields(value, scope, source):
    return [dict(scope=scope, source=source, field=key, value=data)
            for key, data in note_fields(value).items()]
def duration(v):
    return "Not recorded" if v is None else f"{v:.1f} s"
def href(p, label, tree=False):
    return '<a href="' + (TREE if tree else WEB) + e(str(p)) + '">' + e(label) + '</a>'

protocol = load(STUDY / "protocol.json")
identity = load(STUDY / "identity-reveal.json")
results = load(STUDY / "results.json")
decision = load(STUDY / "decision.json")
follow_ups = {row["id"]: row for row in load(STUDY / "follow-up/manifest.json")["rows"]}
selection = load(HERE / "preview-selection.json")
timing_notes = {r["id"]: r for r in load(HERE / "timing-notes.json")["rows"]}
source_corrections = {row["recorded"]: row["actual"] for row in (load(HERE / "source-path-corrections.json")["rows"] if (HERE / "source-path-corrections.json").exists() else [])}
visual_attempts = {(row["id"], row["viewport"]): row for row in (load(HERE / "visual-attempts.json")["rows"] if (HERE / "visual-attempts.json").exists() else [])}
def prior_visual_attempt(rid, size):
    row = visual_attempts.get((rid, "x".join(map(str, size))))
    if not row:
        return None
    return dict(viewport=size, kind=row["kind"], note=row["note"],
                source=WEB + row["firstLog"],
                firstBlocked=WEB + row["firstBlocked"] if row.get("firstBlocked") else None,
                firstStartedAt=row["firstStart"], firstStates=row["firstStatus"],
                reviewedSource=WEB + row["reviewedLog"], reviewedStartedAt=row["reviewedStart"],
                firstSettleMs=row.get("firstSettleMs"), reviewedSettleMs=row.get("reviewedSettleMs"),
                previews=[dict(state=p["state"], step=p["step"], firstStatus=p["firstStatus"],
                               firstImage=WEB + p["firstImage"] if p.get("firstImage") else None,
                               reviewedImage=WEB + p["matchedBlindImage"],
                               published=str(Path(p["published"]).relative_to("docs/arena")))
                          for p in row["previews"]])
assert len(identity) == results["firstSubmissions"] == 36
assert results["observedCoreRecords"] == 432
assert selection["expectedPublicPreviews"] == 216
assert decision.get("decision") and decision.get("publicSummary")
def order(value):
    return value["order"] if isinstance(value, dict) else value
def rank_value(value, metric):
    return value[metric + "Order"] if metric + "Order" in value else value[metric]

reviews = {}
titles = {}
for task in protocol["tasks"]:
    fixed = load(STUDY / "judging" / task / "checks.json")
    for check in fixed["checks"] if isinstance(fixed, dict) else fixed:
        titles[check["id"]] = check.get("title", check.get("goal", check["id"]))
    for rep in range(1, 4):
        folder = STUDY / "reviews" / task / f"group-{rep}"
        reviews[task, rep] = {
            "folder": folder, "visual": load(folder / "visual.json"),
            "ranks": load(folder / "rankings.json"), "results": load(folder / "results.json")
        }


records, previews = [], []
now = datetime.now(timezone.utc).isoformat()
image_dir = DOCS / "images/transfer-ninth"
image_dir.mkdir(parents=True, exist_ok=True)
timing = {r["id"]: r for r in results["timing"]}
effective_checks = {(r["id"], r["check"]): r for r in results["coreObservations"]}
for row in identity:
    task, rep, alias, rid = row["task"], row["repetition"], row["alias"], row["id"]
    review = reviews[task, rep]
    product = next(p for p in review["results"]["products"] if p["alias"] == alias)
    delivery = load(STUDY / "firsts" / rid / "delivery.json")
    review_source = WEB + str((review["folder"] / "results.json").relative_to(ROOT))
    review_history = history_fields(review["results"], "group", review_source)
    review_history += history_fields(product, "product", review_source)
    attempts_path = review["folder"] / "attempts.json"
    if attempts_path.is_file():
        attempts = load(attempts_path)
        if isinstance(attempts, dict) and isinstance(attempts.get("detail"), list):
            detail = [item for item in attempts["detail"] if item.get("alias") == alias]
            if detail:
                review_history.append(dict(scope="product",
                    source=WEB + str(attempts_path.relative_to(ROOT)), field="detail", value=detail))
    checks = []
    for c in product["checks"]:
        effective = effective_checks[rid, c["id"]]
        check_history = note_fields(c)
        viewport_history = [dict(viewport=o.get("viewport"), fields=note_fields(o))
                            for o in c.get("designatedViewportObservations", []) if note_fields(o)]
        if viewport_history:
            check_history["designatedViewportHistory"] = viewport_history
        observed_check = dict(key=c["id"], name=c["id"] + " · " + titles[c["id"]],
            status={"pass": "passed", "fail": "failed"}.get(effective["status"], effective["status"]),
            observation=effective.get("observation", ""), evidence=effective.get("evidence", []),
            detail="", reviewHistory=check_history,
            source=WEB + "arena/transfer-ninth/" + effective["source"])
        checks.append(observed_check)
    counts = Counter(c["status"] for c in checks)
    shots = {"initial": {}, "active": {}}
    blocked_previews = []
    preview_history = [prior_visual_attempt(rid, size) for size in SIZES.values()
                       if (rid, "x".join(map(str, size))) in visual_attempts]
    for state in shots:
        for slot, size in SIZES.items():
            folder = STUDY / "visual" / task / alias / ("x".join(map(str, size)))
            step_number = next(i + 1 for i, item in enumerate(protocol["review"]["states"][task]) if item["id"] == selection["states"][task][state])
            observation = load(folder / "observed.json")
            step = next(x for x in observation["steps"] if x["step"] == step_number)
            assert step["status"] in {"observed", "blocked", "unobserved"}
            recorded_source = folder / step.get("screenshot", f"step-{step_number}.png")
            recorded_relative = str(recorded_source.relative_to(STUDY))
            original = STUDY / source_corrections.get(recorded_relative, recorded_relative)
            prior = prior_visual_attempt(rid, size)
            note = prior["note"] if prior else ""
            if step["status"] != "observed":
                note = step.get("reason", step.get("observation", "Fixed target state was not reached."))
                if not original.is_file():
                    original = folder / "first-blocked.png"
                blocked_previews.append(dict(step=step_number, status=step["status"], state=state, viewport=size, note=note,
                    source=WEB + str((folder / "observed.json").relative_to(ROOT))))
            assert original.is_file(), (rid, size, state, "Keep the actual observed or blocked view.")
            target = image_dir / f"{rid}-{size[0]}x{size[1]}-{state}.webp"
            with Image.open(original) as im:
                assert list(im.size) == size, original
                im.save(target, "WEBP", lossless=True, method=6)
            shots[state][slot] = str(target.relative_to(DOCS))
            previews.append(dict(id="ninth-" + rid, alias=alias, task=task, repetition=rep,
                state=state, viewport=size, original=str(original.relative_to(ROOT)),
                published=str(target.relative_to(ROOT)), note=note,
                conversion="Lossless WebP; original dimensions and pixels retained.",
                priorAttempt=(dict(source=prior["source"], firstBlocked=prior["firstBlocked"],
                    startedAt=prior["firstStartedAt"], kind=prior["kind"],
                    reviewedSource=prior["reviewedSource"], reviewedStartedAt=prior["reviewedStartedAt"],
                    **next(item for item in prior["previews"] if item["state"] == state)) if prior else None)))

    source = DOCS / "candidates" / ("ninth-" + rid)
    if source.exists():
        shutil.rmtree(source)
    original_site = STUDY / "firsts" / rid / "site"
    shutil.copytree(original_site, source)
    shared_assets = None
    license_files = ["LICENSE-Productive-UI.txt"]
    shutil.copy2(ROOT / "LICENSE", source / license_files[0])
    licenses = [{"name": "Productive UI contributions", "spdx": "MIT", "source": WEB + "LICENSE"}]
    if task == "svg":
        assert (source / "LICENSE").is_file()
        licenses.append({"name": "ASCIIFlow", "spdx": "MIT",
                         "source": WEB + f"arena/transfer-ninth/firsts/{rid}/site/LICENSE",
                         "runtimeNotices": "The complete upstream application and the Source Code Pro font licenses remain with the original input and emitted assets."})
    condition = row["condition"]
    revision = protocol["release"] if condition == "release" else protocol["candidate"] if condition == "candidate" else protocol["competitor"]["revision"] if condition == "oil-ui" else None
    folder = str(review["folder"].relative_to(ROOT))
    observed = timing[rid]
    record = dict(
        kind="agent-evaluation", id="ninth-" + rid, task=PUBLIC_TASKS[task], studyTask=task, entry="index.html",
        prompt=f"arena/transfer-ninth/inputs/{task}/TASK.md", candidate=str(source.relative_to(ROOT)),
        status="completed", cohort="skill-transfer-ninth-2026-12-14", split="repeat",
        model=protocol["model"], modelSettings=protocol["reasoning"],
        modelIdentityBasis="Requested dispatch parameters; Host runtime receipt unavailable.", runtimeModelReceipt=None,
        fixtureRevision="transfer-ninth-inputs-2026-12-14",
        arm="productive-ui" if condition in ["release", "candidate"] else condition,
        armName=LABELS[condition], condition=condition, skillRevision=revision,
        budget=dict(seconds=900, enforced=False, tokens=None), serviceMode="local", services=[],
        tools=["WebCodex ll1", "Node", "Playwright", "Chrome"], repetition=rep,
        generation=dict(seconds=observed["workingSeconds"], inputTokens=None, outputTokens=None, totalTokens=None, costUSD=None),
        timing=dict(**observed, method=pick(delivery, "timingBasis", "timeBasis") or "Builder-recorded UTC and observed working duration; original delivery retained."),
        interruptions=delivery.get("interruptions"), interventions=delivery.get("interventions"),
        generationNotes=dict(source=WEB + f"arena/transfer-ninth/firsts/{rid}/delivery.json",
                             fields={key: value for key, value in note_fields(delivery).items()
                                     if key not in {"interruptions", "interventions"}}),
        formatVersion=1,
        evaluatorRevision="transfer-ninth-" + task + "-v1",
        generatedAt=observed.get("endedAt"), published=True,
        environment=review["results"].get("environment"),
        method=dict(desktop=dict(width=1440, height=900), mobile=dict(width=390, height=640),
                    short=dict(width=320, height=480), protocol="arena/transfer-ninth/protocol.json",
                    states=protocol["review"]["states"][task], review=folder),
        checks=checks, licenses=licenses,
        summary=dict(passed=counts["passed"], failed=counts["failed"],
                     unassessed=len(checks)-counts["passed"]-counts["failed"], total=len(checks)),
        observations=dict(anonymousAlias=alias, blockedPreviews=blocked_previews,
                          previewHistory=preview_history, reviewHistory=review_history,
                          firstFailures=product.get("firstFailures"),
                          recovery=product.get("recovery"), browserErrors=product.get("browserErrors", []),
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
        visualVotes=[dict(kind="independent-ai-review", model=None, requestedModel=protocol["model"],
                         reviewedAt=pick(review["ranks"], "judgedAt", "utc", "savedAt", "recordedAt", "at", "timestamp"),
                         evidence=WEB + folder + "/rankings.json", visualEvidence=WEB + folder + "/visual.json",
                         alias=alias, visualOrder=order(review["visual"]), easeOrder=order(rank_value(review["ranks"], "ease")),
                         overallOrder=order(rank_value(review["ranks"], "overall")))],
        sourceFiles=sorted(str(p.relative_to(source)) for p in source.rglob("*") if p.is_file()),
        source="candidates/ninth-" + rid + "/index.html",
        editableSource=TREE + f"arena/transfer-ninth/firsts/{rid}",
        rebuildInstructions=WEB + "arena/transfer-ninth/SOURCE.md",
        runNotes=WEB + f"arena/transfer-ninth/firsts/{rid}/delivery.json",
        publication=dict(publishedAt=now, method="First submissions, matched captures and independent judgments are retained. Pages scopes browser storage per preview and adds indexing metadata.",
                         storage="per-run", deploymentSource=WEB + "scripts/build-pages.py",
                         addedLicenseFiles=license_files,
                         preservedOriginal=TREE + f"arena/transfer-ninth/firsts/{rid}/site",
                         developmentFixturesInOriginal=[], sharedAssets=shared_assets))
    if rid in timing_notes:
        record["timing"]["postSubmissionObservation"] = timing_notes[rid]
        record["timing"]["postSubmissionSource"] = WEB + "arena/transfer-ninth/publication/timing-notes.json"
    if task == "svg":
        record["upstreamSource"] = TREE + "arena/transfer-ninth/inputs/svg/inputs/asciiflow-upstream"
    if condition == "candidate":
        record["skillSource"] = WEB + "arena/transfer-ninth/guides/candidate/GUIDE.md"
    elif condition == "release":
        record["skillSource"] = WEB + "arena/transfer-ninth/guides/release/GUIDE.md"
    elif condition == "oil-ui":
        record["skillSource"] = WEB + "arena/transfer-ninth/guides/oil-ui/GUIDE.md"
    if rid in follow_ups:
        repair = follow_ups[rid]
        record["followUp"] = dict(
            summary="The first submission remains recorded with its native-workflow failure. A separate correction passed independent three-viewport review.",
            evidence=WEB + "arena/transfer-ninth/follow-up/" + rid + "/README.md",
            correctedSource=repair["correctedPreview"],
            repairEvidence=WEB + "arena/transfer-ninth/" + repair["review"],
            requiresRepair=True)
    save(DOCS / "runs" / ("ninth-" + rid + ".json"), record)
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

page = [head("Warp planning, translation review and ASCIIFlow SVG", "36 first builds, nine anonymous comparisons, actual files, 432 fixed core checks and 1,296 designated viewport observations.", "transfer-ninth-study.html"),
    '<body><main class="study"><a href="./?view=results">← Arena</a><h1>Warp planning, translation review and ASCIIFlow SVG</h1>',
    '<p class="lead">Build a new product, improve an existing workflow and extend a complete mature editor. Four conditions, three attempts per task.</p>',
    '<dl class="facts"><div><dt>First builds</dt><dd>36 / 36</dd></div><div><dt>Anonymous comparisons</dt><dd>9 groups</dd></div><div><dt>Requested model</dt><dd>gpt-6.3-astra · max</dd></div><div><dt>Working target</dt><dd>900 seconds</dd></div></dl>',
    '<section><h2>Release decision</h2><p>' + e(decision["publicSummary"]) + '</p><p>'
    + href("arena/transfer-ninth/decision.json", "Recorded decision") + ' · '
    + href("arena/transfer-ninth/adoption-review/review.md", "Independent adoption review") + ' · '
    + href("arena/transfer-ninth/README.md", "Research and observed failures") + '</p></section>',
    '<section><h2>Reviewed corrections</h2><p>Six SVG first submissions failed native keyboard or touch continuation. Their corrected previews preserve the original drawings and passed new independent reviews at all three sizes. The first scores and release decision remain unchanged.</p><p>'
    + href("arena/transfer-ninth/follow-up/README.md", "Open corrections, source and review evidence") + '</p></section>',
    '<section><h2>Anonymous preference</h2><div class="table-scroll"><table class="batch-table"><thead><tr><th>Candidate vs</th><th>Visual</th><th>Ease</th><th>Overall</th></tr></thead><tbody>']
for other in ["oil-ui", "release", "no-skill"]:
    cells = []
    for metric in ["visual", "ease", "overall"]:
        r = results["preference"][metric][other]
        cells.append(f'<td>{r["wins"]} / {r["ties"]} / {r["losses"]} / {r["unobserved"]}</td>')
    page.append('<tr><th scope="row">' + e(LABELS[other]) + '</th>' + "".join(cells) + '</tr>')
page += ['</tbody></table></div><p>Wins / ties / losses / unobserved. Every column retains all nine planned pairs. Each group had a fresh independent reviewer. Reviewers saved their visual rankings first, then judged ease of use and which product to keep after doing the work.</p>',
    '<p>' + href("arena/transfer-ninth/results.json", "Results and every core observation") + ' · '
    + href("arena/transfer-ninth/identity-reveal.json", "Identity reveal") + ' · '
    + href("arena/transfer-ninth/recompute.py", "Recompute") + '</p></section>']

for task in protocol["tasks"]:
    page += [f'<section id="{task}"><div class="batch-heading"><h2>{e(NAMES[task])}</h2><a href="task-{PUBLIC_TASKS[task]}.html">Original brief</a></div><p>{e(DESCRIPTIONS[task])}</p>',
        '<div class="table-scroll"><table class="batch-table"><thead><tr><th>Condition and first builds</th><th>Fixed checks</th><th>Median elapsed / reported work</th></tr></thead><tbody>']
    for condition in protocol["conditions"]:
        f = results["functions"][task][condition]
        trials = sorted([r for r in identity if r["task"] == task and r["condition"] == condition], key=lambda r: r["repetition"])
        links = " · ".join(f'<a href="./?view=results&amp;run=ninth-{r["id"]}">Trial {r["repetition"]}</a>' for r in trials)
        page.append(f'<tr><th scope="row">{e(LABELS[condition])}<small>{links}</small></th><td>{f["passed"]} / {f["total"]}<small>{f["failed"]} failed · {f["blocked"]} blocked · {f["unobserved"]} unobserved</small></td><td>{duration(f["medianElapsedSeconds"])} elapsed<small>{duration(f["medianWorkingSeconds"])} work · {f["observedTimeCount"]}/3 recorded</small></td></tr>')
    task_pairs = results["preferenceByTask"][task]
    page.append('</tbody></table></div><p>Candidate visual wins against Oil UI were ' + str(task_pairs["visual"]["oil-ui"]["wins"]) + '/3. Overall wins against the release were ' + str(task_pairs["overall"]["release"]["wins"]) + '/3.</p><p>'
        + ' · '.join(href(f"arena/transfer-ninth/reviews/{task}/group-{rep}/review.md", f"Group {rep} review") for rep in range(1, 4)) + '</p></section>')
    brief = (STUDY / "inputs" / task / "TASK.md").read_text()
    task_page = [head(NAMES[task], DESCRIPTIONS[task], f"task-{PUBLIC_TASKS[task]}.html"),
        '<body><main class="task-brief"><a href="transfer-ninth-study.html">← Ninth study</a><h1>' + e(NAMES[task]) + '</h1><pre lang="en">' + e(brief) + '</pre><div class="links">',
        href(f"arena/transfer-ninth/inputs/{task}/TASK.md", "Original prompt"),
        href(f"arena/transfer-ninth/inputs/{task}", "Complete starting files", tree=True),
        href("arena/transfer-ninth/SOURCE.md", "Edit or rebuild a product"),
        f'<a href="./?view=conditions&amp;task={PUBLIC_TASKS[task]}">Run this task</a></div></main></body></html>']
    (DOCS / f"task-{PUBLIC_TASKS[task]}.html").write_text("\n".join(task_page) + "\n")

counts = results["rawCoreStatusCounts"]
page += [
    '<section><h2>Failures and recovery</h2><p>' + str(counts.get("pass", 0)) + ' passed, '
    + str(counts.get("fail", 0)) + ' failed, ' + str(counts.get("blocked", 0)) + ' blocked and '
    + str(counts.get("unobserved", 0)) + ' unobserved core records. Original first failures, saved outputs and recovery attempts remain in the nine review records.</p><p>'
    + href("arena/transfer-ninth/results.json", "Every core and designated viewport observation") + ' · '
    + href("arena/transfer-ninth/adoption-review/review.md", "Independent findings and release decision") + '</p></section>',
    '<section><h2>Conditions and evidence</h2><p>All builders were assigned the same model, reasoning setting, task inputs, tools and working target. Candidate instructions and task allocation were fixed before the first build. Requested model parameters and worker self-reports remain separate; actual runtime receipts were unavailable.</p>',
    '<p>Review positions were fixed before building. Each condition occupies three different positions within each task and appears in each position two or three times across the nine groups. Each pair appears in either order four or five times overall. Each development mode has one domain.</p>',
    '<p>Reviewers capture four matched visual states at 1440 × 900, 390 × 640 and 320 × 480 before saving visual judgments and reading core-check answers. Original screenshots, transient waits, blocked steps and native files are retained. The public preview selection—step 1 and step 3—was fixed before the first submission.</p>',
    '<p>The fixed denominator is 432 product-core records. All twelve cores in every task use all three viewports, giving 1,296 designated observations. A core passes only when every designated size passes; any observed size failure fails it. Otherwise blocked and unobserved evidence remains unresolved.</p>',
    '<p>Frozen gates require at least 6/9 visual wins against Oil UI, at least 6/9 overall wins against the release and at least 2/3 overall wins per task. Each core must match or exceed the release across three attempts. If either arm has no observed pass/fail on a core, non-regression remains unresolved. Confirmed all-fail comparisons stay recorded as failures. Independent adoption review also checks complete original features and major data loss.</p>',
    '<p>Elapsed time uses recorded UTC start and finish. Work time uses builder-reported duration with only observed queue time deducted. Overruns and incomplete firsts remain included. Actual token use and cost are null; the 20% token-reduction goal remains unmet.</p>',
    '<p>The complete ASCIIFlow source at <code>' + e(protocol["upstream"]["svg"]["version"]) + '</code>, its original license, fixed client/build dependencies and local fonts were supplied before building. First products and source remain intact. Live previews receive per-run browser storage and indexing metadata during the Pages build.</p>',
    '<p>' + href("arena/transfer-ninth/protocol.json", "Frozen protocol") + ' · '
    + href("arena/transfer-ninth/prepare-replay.py", "Prepare a replay") + ' · '
    + href("arena/transfer-ninth/SOURCE.md", "Edit or rebuild source") + ' · '
    + href("arena/transfer-ninth/preview-sources.json", "Original preview sources") + ' · '
    + href("arena/transfer-ninth/guides", "Frozen guides and licenses", tree=True) + ' · '
    + href("arena/transfer-ninth/firsts", "First builds and source", tree=True) + ' · '
    + href("arena/transfer-ninth/inputs/svg/inputs/asciiflow-upstream/LICENSE", "ASCIIFlow license") + ' · '
    + href("arena/transfer-ninth/judging", "Fixed checks and independent readers", tree=True) + '</p></section>',
    '<section><h2>Earlier studies</h2><p><a href="transfer-eighth-study.html">Rehearsal cues, tool lending and complete Sqlime</a>, <a href="transfer-seventh-study.html">Receipts, recording regions and miniPaint</a>, <a href="transfer-sixth-study.html">Swim heats, label sheets and GraphvizOnline</a>, <a href="transfer-fifth-study.html">Clearance, meters and SVG-Edit</a>, <a href="mature-extension-study.html">Named versions in the complete Markdown Editor</a>, <a href="transfer-fourth-study.html">Calibration, check-in and map rounds</a>, <a href="transfer-third-study.html">Continue across devices</a>, <a href="transfer-second-study.html">Revision and handoff</a>, <a href="transfer-study.html">The first four-condition study</a> and <a href="fourth-study.html">The earlier Anthropic comparison</a> retain their first results.</p></section></main></body></html>']
(DOCS / "transfer-ninth-study.html").write_text("\n".join(page) + "\n")
print(json.dumps(dict(records=len(records), matchedPreviews=len(previews), decision=decision["decision"])))
