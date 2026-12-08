# Reproduction and source linkage — ordinary cold260

## Durable task and frozen source

Project: /home/nvidia/ping/productive-ui. WebCodex task:889e1867193d4e7292f86ff1d5194955.

[Supplied source inventory](../../../../evidence/v08/ordinary-cold-260/input-source.json) records the freeze at 2026-12-08T06:20:41.754857Z:434 files,19,025,041 bytes. Its complete input root is /home/nvidia/ping/productive-ui/.artifacts/ordinary-cold-260/input. The reviewer served its docs directory and made no changes there. Existing inventory includes the selected entries and their dependent assets; the reviewer did not inspect earlier versions or builder documents.

| Product / profile | Entry on http://127.0.0.1:25280 |
| --- | --- |
| stillwork | /demo/?scene=inbox&mode=after |
| bookshop | /studies/plain-brief-bookshop/refinement-18/ |
| manri | /studies/plain-brief-photography/ |
| morrow | /studies/morrow-press/ |
| frame | /studies/frame-studio/ |
| borrowed | /studies/borrowed-workshop/candidate-v2/ |

The initially supplied bookshop parent entry and missing-index server outcome remain in [first-route-outcome.json](../../../../evidence/v08/ordinary-cold-260/first-route-outcome.json).

## Exact review machinery and records

The [worker](../../../../evidence/v08/ordinary-cold-260/native-worker.cjs) contains the static server, persistent Chromium launch, screenshot/visible-snapshot capture and JSON-line control loop. It uses the project's installed Playwright 1.65.2. The [earlier worker](../../../../evidence/v08/ordinary-cold-260/native-worker-before-svg-fix.cjs) preserves the generic HTML-body reader that failed on the first native SVG document.

[Native session](../../../../evidence/v08/ordinary-cold-260/native-session.jsonl) is the append-only source of exact commands, results, native dialogs, downloads, page errors and timestamps. Command entries have event=command, id and code; result entries have event=result, the same id, ok and the observed result/error. Touch and enlarged-text helper definitions are also present as command source. Snapshot files include viewport metrics, visible accessibility text and document text.

Profiles remain under .artifacts/ordinary-cold-260/profiles/<name>. Each product has a primary profile and a separate <name>-restored profile. Main profiles hold the final cold/offline edits; restored profiles demonstrate the earlier native-transfer packages followed by a next edit. The original transfer downloads preserve the pre-completion drafts described in the report.

## Original media used through native inputs

All paths below are relative to the frozen input/docs root.

| Source asset | Native use |
| --- | --- |
| studies/plain-brief-photography/assets/family-kitchen.jpg | Stillwork workshop document; downloaded/opened original |
| studies/plain-brief-photography/assets/family-breakfast.jpg | Stillwork photo brief, MANRI family inquiry and Frame F-0107 |
| studies/plain-brief-photography/assets/brand-hands.jpg | MANRI creator inquiry and completed book catalogue draft |
| studies/plain-brief-photography/assets/brand-studio.jpg | Frame F-0108; downloaded/opened original |
| studies/plain-brief-photography/assets/tainan-alley.jpg | 頁邊 custom catalogue cover; downloaded/opened original |
| studies/frame-studio/assets/mountain.svg | Morrow MP-1043 |
| studies/frame-studio/assets/botanical.svg | Morrow MP-1044; downloaded/opened original SVG |

The [evidence index](evidence-index.md) lists every native downloaded filename and its byte size. Native UI exports include Stillwork workspace JSON; 頁邊 complete data JSON and initial reservation text; MANRI two inquiry JSON files, inquiry text and tracking JSON; Morrow workspace JSON; Frame all-case JSON and HTML quote; Borrowed complete ledger JSON. Originals were opened as actual browser file documents. No source fixture was injected directly into application storage.

## Inspect or repeat a native session

From the project directory, start the saved worker with:

```sh
node evidence/v08/ordinary-cold-260/native-worker.cjs
```

The ready line identifies its PID and private port 25280. Send one JSON object per input line. For example, this inspects the saved Stillwork primary profile:

```json
{"id":"review-inspect-stillwork","code":"const p=await launch('stillwork');return await p.locator('body').ariaSnapshot();"}
```

Use the same origin/port for the saved profiles. For a fresh native repetition, launch with a new profile name using launch(product, profileName), then use pages[profileName] and contexts[profileName] in the selected workflow commands from native-session.jsonl. Use new screenshot tags and download filenames so the preserved first outcomes remain available. The action log supplies exact ordinary input values, native file paths, corrections, saved-state observations, transfer confirmations and subsequent edits.

Cold continuation used complete context closure, stopServer and process exit, followed by a newly started worker and the same profile. Offline steps used context.setOffline(true), native reload, visible UI inspection and native saves. Native file restoration used each product's advertised import/restore action in a separate profile.

The200% check doubled rendered computed font-size and numeric line-height in the current DOM; reload cleared those presentation changes. Native OS text scale and zoom shortcut attempts produced no rendered scale change. Touch used CDP Input.dispatchTouchEvent at the observed control bounds. No application state was injected.

## Owned process lifecycle and cleanup

| Process ID | OS PID | Outcome |
| --- | ---: | --- |
|597924cd7c4f48b487ec285b9115dae4|3863757|Initial server stopped on missing bookshop parent index|
|b0492b8857f2450eb8f25d7114932dee|3868981|Owned process group stopped after SVG HTML-body reader timeout|
|6d6d0bbb16af43c49801c2ff50884384|3970028|All browsers closed; server stopped; clean exit0 before final cold pass|
|c999fc5b43294cbfaefd2bb7ff837357|4017663|Final worker; closure recorded in resource-cleanup.json and durable process result|

The review used only port 25280 in its allocated 25280–25299 range. Formal Atlas/Kanso resources, shared19544/PID3307356 and176/177 resources were not operated. Disk usage was observed at 71%, below the 80% limit. Writes stayed within the three allocated ordinary-cold-260 directories. No source edits, deployment, Git operations, hashes, checksums or fingerprint mechanisms were introduced.
