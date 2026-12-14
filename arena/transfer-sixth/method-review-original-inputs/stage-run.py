from pathlib import Path
import sys,shutil,json,datetime
BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[2]
rid=sys.argv[1]
protocol=json.loads((BASE/"protocol.json").read_text())
assert protocol.get("frozenAt"),"Freeze after independent method acceptance first"
row=next(x for x in json.loads((BASE/"private/assignments.json").read_text()) if x["id"]==rid)
run=BASE/"runs"/rid
assert not run.exists(),run
run.mkdir(parents=True)
shutil.copytree(BASE/"inputs"/row["task"],run/"input")
if row["condition"]!="no-skill":shutil.copytree(BASE/"guides"/row["condition"],run/"guide")
if row["task"]=="heat-sheet":(run/"site").mkdir()
else:shutil.copytree(run/"input/product",run/"site")
(run/"output").mkdir()
text="""# Work order

Record current runner UTC as startedAt at your first workspace read. Read input/TASK.md and its supplied files. Use guide/SKILL.md and relevant assigned material when present. Work independently in this directory. Do not inspect parent research, other runs, evaluation files, hidden data or another design skill. Do not involve other workers. Keep input and the assigned guide unchanged.

Build the working static product in site/ with site/index.html as its entry. A supplied existing product is already copied there when relevant. Preserve its original data, complete source, functions and licenses. Keep runtime assets together so it works offline over HTTP at any directory path. For the supplied mature graph product, keep the complete original Ace and runtime files available, including all editor settings and native output formats.

Use normal keyboard navigation on desktop and touch on phones. The product must work on desktop and narrow phones, including 390 and 320 CSS pixels. Keep your own checks, screenshots and work material in output/. Use the installed Node, Playwright and Chromium in the background and free public references as needed. Stop temporary servers and browsers on completion. No paid services, extra models, GPU work, new hashes/checksums, commits, publishing, work cards or changes outside this run.

Aim for 900 working seconds including your checks. This is a soft target. Record actual UTC elapsed time; deduct only observed queue time and report that separately. Retain actual failures, unfinished work, interruptions and outside interventions. Submit your first outcome once by writing delivery.json here, using:
startedAt and endedAt as UTC timestamps, observedWorkingSeconds, observedQueueSeconds, actualTokens: null, costUSD: null, entry: "site/index.html", httpRoot: "site", checks (actual checks and outcomes), interventions (empty when none).

Stop writing when submitted. Do not revise the first submission, expose assignment details in the product, or describe planned checks as completed.
"""
(run/"RUN.md").write_text(text)
print(json.dumps({"id":rid,"task":row["task"],"run":str(run.relative_to(ROOT)),"preparedAt":datetime.datetime.now(datetime.timezone.utc).isoformat()}))
