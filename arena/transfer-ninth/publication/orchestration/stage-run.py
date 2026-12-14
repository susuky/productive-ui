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
if row["condition"]!="no-skill":
    shutil.copytree(BASE/"guides"/row["condition"],run/"guide")
    (run/"guide/GUIDE.md").rename(run/"guide/SKILL.md")
if row["task"]=="warp":(run/"site").mkdir()
elif row["task"]=="translate":shutil.copytree(run/"input/inputs",run/"site")
elif row["task"]=="svg":shutil.copytree(run/"input/inputs/asciiflow-original-site",run/"site")
else:raise ValueError(row["task"])
(run/"output").mkdir()
text="""# Work order

Record current runner UTC as startedAt at your first workspace read. Read input/TASK.md and its supplied files. Use guide/SKILL.md and relevant assigned material when present. Work independently in this directory. Do not inspect parent research, other runs, evaluation files, hidden data or another design skill. Do not involve other workers. Keep input and the assigned guide unchanged.

Build the working static product in site/ with site/index.html as its entry. An existing product is already copied there when relevant. Preserve original data, complete source, functions and licenses. Keep runtime assets together so it works offline over HTTP at any directory path. {TASK_CONTEXT} Follow the supplied actual product request; these instructions impose no particular layout or implementation framework.

Use normal keyboard navigation on desktop and touch on phones. The product must work at 1440×900 desktop and 390×640 and 320×480 phone viewports. Use installed Node 24.15, Playwright 1.65.2 and executablePath /home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome (Chromium159), headless with --disable-gpu. Use en-US, device scale 1, isMobile/hasTouch for phones, and serviceWorkers block. Record the actual CSS viewport rather than modifying the test browser to disguise a layout issue. Keep checks, screenshots and work material in output/. Retain a compact set of deciding screenshots and original failures, rather than capturing every locator or key. Keep regenerable work out of the submitted site. At runtime, testing serves the product from one trustworthy local HTTP origin (localhost or 127.0.0.1) and blocks outside requests. Keep runtime local. Development can consult free public primary references. Exercise the existing native workflows before adding a feature and preserve editable work when returning to them. Stop temporary servers and browsers on completion. No paid services, extra models, GPU work, new hashes/checksums, commits, publishing, work cards or changes outside this run.

Aim for 900 working seconds including your checks. This is a soft target. Record actual UTC elapsed time; deduct only observed queue time and report it separately. Retain actual failures, unfinished work, interruptions and outside interventions. Submit the first outcome once by writing delivery.json here with:
startedAt and endedAt as UTC timestamps, observedWorkingSeconds, observedQueueSeconds, actualModel: null, actualReasoning: null, actualTokens: null, costUSD: null, entry: "site/index.html", httpRoot: "site", checks (actual actions and results), interventions (empty when none).
You may add concise outcome notes. Do not infer usage or actual runtime model from the request.

Stop writing when submitted. Do not revise the first submission, expose assignment details in the product, or describe planned checks as completed.
"""
contexts={
"warp":"",
"translate":"The supplied translation editor and its independent guide must retain their original file formats and working features.",
"svg":"The supplied complete mature drawing application includes its source, local dependencies, fonts and a working build recipe in input/inputs/. To rebuild, work on a separate copy under output/ and retain your editable source and build recipe with the first submission; serve the final runtime from site/. Do not place dependency caches or temporary servers in site/."
}
text=text.replace("{TASK_CONTEXT}",contexts[row["task"]])
(run/"RUN.md").write_text(text)
print(json.dumps({"id":rid,"task":row["task"],"run":str(run.relative_to(ROOT)),"preparedAt":datetime.datetime.now(datetime.timezone.utc).isoformat()}))
