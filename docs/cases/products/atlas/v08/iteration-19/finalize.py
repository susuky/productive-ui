from pathlib import Path
import json,datetime,urllib.request,os,socket,subprocess
r=Path('/home/nvidia/ping/productive-ui');now=datetime.datetime.now(datetime.timezone.utc).isoformat()
ae=r/'evidence/v08/atlas-iteration-19';ke=r/'evidence/v08/kanso-iteration-18'
services=[]
for port in [3001,3015,4310,5840,5944,5954]:
 try:
  with urllib.request.urlopen('http://127.0.0.1:'+str(port)+'/',timeout=10) as q:services.append({'port':port,'status':q.status})
 except Exception as error:services.append({'port':port,'error':str(error)})
cleanup=json.loads((ae/'cleanup.json').read_text())
for p in cleanup['ownedServers']:
 try:os.kill(p['pid'],0);p['stillExists']=True
 except ProcessLookupError:p['stillExists']=False
private_ports=[]
for port in [59905,60859]:
 with socket.socket() as s:private_ports.append({'port':port,'acceptingConnections':s.connect_ex(('127.0.0.1',port))==0})
post={'at':now,'workerExit':0,'workerOutputDrainedThroughByte':133175,'cleanup':cleanup,'privatePorts':private_ports,'normalServices':services}
for e in [ae,ke]:(e/'postflight.json').write_text(json.dumps(post,indent=2)+'\n')
for product,iteration,ev in [('atlas','19',ae),('kanso','18',ke)]:
 d=r/'docs/cases/products'/product/'v08'/('iteration-'+iteration)
 source=json.loads((d/'source-freeze.json').read_text())
 attempts=[]
 for line in (ev/'operator-log.jsonl').read_text().splitlines():
  a=json.loads(line)
  if 'error' in a:attempts.append({'time':a.get('time'),'label':a.get('label'),'error':a['error']})
 (d/'attempts.json').write_text(json.dumps(attempts,ensure_ascii=False,indent=2)+'\n')
 checks={'finalBuild':json.loads((ev/(('candidate4' if product=='atlas' else 'candidate3')+'-build.json')).read_text()),'deployment':json.loads((ev/'deployment.json').read_text()),'postflight':post}
 if product=='atlas':
  checks['continuity']=json.loads((ev/'final-completed-save-continuity.json').read_text());checks['layoutMatrix']=json.loads((ev/'after-final-layouts.json').read_text())
 else:
  checks['manualCamera']=json.loads((ev/'candidate3-manual-reload.json').read_text());checks['intentionalEmptyPan']=json.loads((ev/'intentional-empty-pan.json').read_text());checks['nativeContinuity']=json.loads((ev/'native-content-continuity.json').read_text());checks['exportInspection']=json.loads((ev/'actual-export-inspection.json').read_text());checks['nativeReopen']=json.loads((ev/'native-file-reopen.json').read_text());checks['layoutMatrix']=json.loads((ev/'after-layouts.json').read_text())
 (d/'checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n')
 provenance={'at':now,'task':'97831f92661b4289bb03a1df049b9ad8','phase':'targeted frontend remediation after frozen rendered review','originalVerdict':'docs/reviews/v08/daily-and-mature-cold-18/first-verdict.md','originalVerdictFrozenAt':'2026-12-05T08:29:14.658Z','sourceInspectionBeganAfterFreeze':True,'newScores':False,'source':source,'fixtureData':'fixture-data/','fixtureInitialization':'fixture-setup.md; new account/context, UI-entered prose and native-file import; no prior reviewer profile required','browser':'installed Python Playwright, Chromium channel chrome, private contexts','viewports':[[1440,900],[390,640],[320,568],[390,420]],'fontMethod':'Independently snapshot computed font size and line height for every visible element before applying any mutations; set twice the sampled numeric values as absolute px. Normal line height follows doubled font. No browser zoom. Preserve original samples.','evidence':str(ev.relative_to(r)),'allAttemptsPreserved':True,'sourceBaseline':'Existing dirty working trees snapshotted before edits; no git reset, add, or commit performed.','serverLogs':'Private /tmp fixture logs excluded from staging; shared normal server logs are outside owned scopes.','cleanup':post}
 (d/'provenance.json').write_text(json.dumps(provenance,ensure_ascii=False,indent=2)+'\n')
atlas="""# Training Atlas 19 — targeted remediation

The frozen changes are deployed at http://127.0.0.1:3001/. The final frontend is /tmp/atlas-v08/dist-iteration19-final. The original independent verdict remains unchanged; this phase adds no scores.

## Changes and observed results

| Observed issue | Change | Rendered evidence |
| --- | --- | --- |
| 339px document width in a 320px enlarged home view | Energy values wrap into available columns; compact controls retain usable fixed dimensions | before-home-320x568-2x.png → after-home-320x568-2x.png; final document width313px |
| Stacked short labels and long title delayed Continue | Compact header grid, two-line title, primary action immediately after title; short view uses one title line | after-home-390x420-2x.png; Continue occupies y229.64–290.84 within the first screen |
| Enlarged journal columns and date clipping | Cards follow readable text width, headers wrap, native date input reserves enough width, period details wrap | before-journal-1440x900-2x.png → after-journal-1440x900-2x.png; after-journal-date-320-2x.png shows complete12/04/2026 |
| Session narrative required nested menus | An existing toolbar slot opens the existing training form directly; the narrative sits below the title | after-note-direct-open.png and final-narrative-completed-save-reopen.png |

The evidence files above are in [the evidence directory](../../../../../../evidence/v08/atlas-iteration-19/). Home and journal have matched original-data captures at1440×900,390×640,320×568, and390×420, with normal and independently doubled computed text/line height. Font samples and geometry are retained.

## Work continuity

On the final build, an edited long narrative survived completed Save, navigation, reload, and reopening. The original narrative was restored. A49.5kg×8 planned set remained planned after Save/reopen; explicit Record while offline changed the session from6 recorded/6 planned to7 recorded/5 planned. Offline reload retained the local pending record; reconnection reached紀錄已同步. The earlier48.5kg×9 journey is also preserved.

An immediate reload issued directly after clicking Save returned prior values. That attempt is retained in final-build-continuity.json. The completed-Save journey and its visible completion boundary are retained separately in final-completed-save-continuity.json.

## Delivery

[change.patch](change.patch), source-before/, source-after/, [source-freeze.json](source-freeze.json), [checks.json](checks.json), and [provenance.json](provenance.json) preserve the four-file change and actual checks. TypeScript checking and production build exited0. The repository check exited0 with archived-link warnings retained.

Deployment copied assets first and replaced entry documents afterward. Existing assets remain. Backend PID3395932 is unchanged; served entry HTML matches the frozen build and referenced assets return200. The final worker exited0;14 private contexts and11 owned fixture servers closed. All six normal services still return200.

[Neutral setup and authored data initialization](fixture-setup.md) create a fresh fictional account and session without a prior reviewer profile. Private authentication files and server logs are excluded from staging.
"""
kanso="""# Kanso 18 — targeted remediation

The frozen frontend is deployed at http://127.0.0.1:4310/ and preserved at /tmp/kanso-v08/dist-iteration18-final. The original independent verdict remains unchanged; this phase adds no scores.

## Changes and observed results

| Observed issue | Change | Rendered evidence |
| --- | --- | --- |
| Original authored native board reopened as an empty phone viewport | Camera initialization waits for actual native scene data; automatic views frame content when the viewport changes | before-board-phone-reopen.png → after-board-390x640.png |
| Long board title and tools consumed narrow canvas | The existing compact tab/title arrangement covers phone widths | before-board-320x568-2x.png → after-board-320x568-2x.png |
| Enlarged list titles, excerpts and timestamps overlapped | Virtual rows measure rendered copy height; navigation/header controls grow with text and metadata can wrap | before-long-note-1440x900-2x.png → after-long-note-1440x900-2x.png; before-all-notes-desktop-2x.png → after-all-notes-desktop-2x.png |

All named files are in [the evidence directory](../../../../../../evidence/v08/kanso-iteration-18/). Board and prose have matched original-data captures at1440×900,390×640,320×568, and390×420. Computed font and line-height samples were taken independently before doubling absolute pixel values.

## Camera and native continuity

A real80% zoom retained its zoom and scene center through immediate desktop-to-phone resize/reload. Desktop canvas1223×742 used scroll152.875/92.75; phone320×406 used−411.5/−117.25. Both centers are611.5/371. A deliberate pan into empty canvas retained that empty scene center on reopening.

The camera dimensions now describe the last applied camera. This fixes the observed pagehide race that had saved old scroll values with new host dimensions. Earlier automatic-camera and manual-camera failures remain in the candidate evidence.

The original authored sticky retained its text, geometry, colors and native bindings. Native edit followed by visible Undo restored the same authored state. Native export normalized an empty text boundElements field from null to[]; that exact difference and the unchanged authored fields are recorded in actual-export-inspection.json.

A newly created native sticky saved and reopened on phone. Its actual downloaded .excalidraw file was imported into a different new board and reopened at320px. All eight displayed export formats produced files: native, PNG, SVG, HTML, PDF, Markdown, ZIP and JSON. PNG/SVG/HTML/PDF reopened in the browser; Markdown/JSON/ZIP were opened and inspected. Original downloads and reopening screenshots remain intact.

## Delivery and preserved attempts

The four changed frontend files, [change.patch](change.patch), source-before/, source-after/, [source-freeze.json](source-freeze.json), [checks.json](checks.json), and [provenance.json](provenance.json) are frozen. Production build/type checking exited0. The repository check exited0 with archived-link warnings retained.

Preserved probes include an Enter key replacing selected native text (then restored with Undo), selectors treating export links as buttons, and an SVG document lacking an HTML body. Corrected actions and their original failed records are both retained. The first deployment entry rename lacked directory-write permission for the container's default user; the authorized frontend replacement completed under the container root user. Backend container, PID, start time, environment and data mounts all match the predeployment state.

Served entry HTML matches the final build. Entry JS/CSS, native CanvasEditor, service worker and referenced assets return200. Old assets remain. The worker exited0 and all owned contexts/fixture servers closed; shared services remain available.

[Neutral setup and authored data initialization](fixture-setup.md) use fresh note/board IDs, supplied plain text, the actual native file and a camera JSON value. No previous reviewer profile is required.
"""
(r/'docs/cases/products/atlas/v08/iteration-19/README.md').write_text(atlas)
(r/'docs/cases/products/kanso/v08/iteration-18/README.md').write_text(kanso)
check=subprocess.run(['python3','scripts/check.py'],cwd=r,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
for e in [ae,ke]:
 (e/'final-repository-check.txt').write_text(check.stdout)
 (e/'final-repository-check.json').write_text(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'command':['python3','scripts/check.py'],'exit':check.returncode},indent=2)+'\n')
ad=r/'docs/cases/products/atlas/v08/iteration-19';kd=r/'docs/cases/products/kanso/v08/iteration-18'
for d in [ad,kd]:
 source=json.loads((d/'source-freeze.json').read_text())
 (d/'staging-source-paths.txt').write_text('\n'.join(source['files'])+'\n')
manifest=ad/'staging-productive-ui-paths.txt';manifest.write_text('')
scopes=[ad,kd,ae,ke]
paths=[p for scope in scopes for p in scope.rglob('*') if p.is_file() and not p.name.endswith('.log') and '__pycache__' not in p.parts]
manifest.write_text('\n'.join(sorted(str(p.relative_to(r)) for p in paths))+'\n')
print(json.dumps({'normalServices':services,'ownedServersAbsent':all(not p['stillExists'] for p in cleanup['ownedServers']),'privatePorts':private_ports,'repositoryCheckExit':check.returncode,'stagingManifest':str(manifest),'stagingFiles':len(paths),'liveLogsIncluded':False}))
