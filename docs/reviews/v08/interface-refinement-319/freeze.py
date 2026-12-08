from pathlib import Path
import json,shutil,subprocess,difflib,socket,os,html
root319=Path('/home/nvidia/ping/productive-ui')
docs319=root319/'docs/reviews/v08/interface-refinement-319'
evidence319=root319/'evidence/v08/interface-refinement-319'
work319=root319/'.artifacts/integration-318-exact-source'
artifact319=root319/'.artifacts/interface-refinement-319'
promotion319=json.loads((evidence319/'source-promotion.json').read_text())['copied']
files319={x['candidate']:x['source'] for x in promotion319}
for name319 in ['catalog.js','styles.css','refinement.css','display.woff2']:
 relative319='docs/studies/plain-brief-bookshop/refinement-3/'+name319
 files319[relative319]=relative319
manifest319=[]
for candidate319,original319 in sorted(files319.items()):
 before319=docs319/'source/before'/candidate319;after319=docs319/'source/after'/candidate319
 before319.parent.mkdir(parents=True,exist_ok=True);after319.parent.mkdir(parents=True,exist_ok=True)
 if not before319.exists():shutil.copy2(root319/original319,before319)
 shutil.copy2(work319/candidate319,after319)
 manifest319.append({'path':candidate319,'beforeBytes':before319.stat().st_size,'afterBytes':after319.stat().st_size,'changed':before319.read_bytes()!=after319.read_bytes()})
inputs319=root319/'docs/reviews/v08/ordinary-refinement-309/reviewer-inputs'
shutil.copytree(inputs319,docs319/'reviewer-inputs')
patch319=[]
for row319 in manifest319:
 if not row319['changed']:continue
 p319=row319['path']
 patch319.extend(difflib.unified_diff((docs319/'source/before'/p319).read_text().splitlines(True),(docs319/'source/after'/p319).read_text().splitlines(True),fromfile='a/'+p319,tofile='b/'+p319))
(docs319/'source-changes.patch').write_text(''.join(patch319))
(docs319/'source-files.json').write_text(json.dumps(manifest319,indent=2)+'\n')
for frozen319 in ['source/before','source/after','reviewer-inputs']:
 for p319 in (docs319/frozen319).rglob('*'):
  if p319.is_file():p319.chmod(0o444)
events319=[json.loads(line) for line in (evidence319/'events.jsonl').read_text().splitlines()]
starts319=[e for e in events319 if e['type'] in ['chrome-start','server-start']]
processes319=[]
for event319 in starts319:
 pid319=event319['data']['pid']
 try:os.kill(pid319,0);present319=True
 except ProcessLookupError:present319=False
 processes319.append({'start':event319,'present':present319})
ports319=[]
for port319 in range(26340,26360):
 s319=socket.socket();s319.settimeout(.2)
 code319=s319.connect_ex(('127.0.0.1',port319));s319.close()
 ports319.append({'port':port319,'open':code319==0})
if any(x['present'] for x in processes319) or any(x['open'] for x in ports319):raise RuntimeError('Owned runtime still open')
removed319=[]
for profile319 in sorted({e['data']['profile'] for e in starts319 if e['type']=='chrome-start'}):
 p319=artifact319/profile319
 if p319.parent!=artifact319:raise RuntimeError('Unexpected profile path')
 if p319.exists():shutil.rmtree(p319);removed319.append(profile319)
(evidence319/'final-process-cleanup.json').write_text(json.dumps({'processes':processes319,'ports':ports319,'removedProfiles':removed319,'controller':{'pid':3542315,'exitCode':0,'outputCharactersDrained':37896}},indent=2)+'\n')
(docs319/'REVIEWER-START.md').write_text("""# Product candidates

Six complete applications are in `source/after/docs`. Serve that directory with your own localhost server and use a new browser profile.

| Product | Entry | Complete native input |
| --- | --- | --- |
| Stillwork | `/demo/?scene=inbox&mode=after` | `reviewer-inputs/stillwork-workspace.json` |
| Borrowed | `/studies/borrowed-workshop/candidate-v2/` | `reviewer-inputs/borrowed-all.json` |
| Morrow Press | `/studies/morrow-press/` | `reviewer-inputs/morrow-workspace.json` |
| MANRI | `/studies/plain-brief-photography/#studio` | `reviewer-inputs/manri-tracking.json` |
| Frame | `/studies/frame-studio/` | `reviewer-inputs/frame-all.json` |
| Bookshop | `/studies/plain-brief-bookshop/refinement-18/` | `reviewer-inputs/bookshop-all.json` |

Use the complete input through each application's own import control. Inspect and operate the actual product. Form your own rubric and first impression before reading implementation reports. Preserve your own observations and first failures. Keep the supplied source and data unchanged; use separate output, browser profiles and ports.
""")
cold319=json.loads((evidence319/'whole-cold-final.json').read_text())
bench319={'runtimeFiles':len(manifest319),'changedFiles':sum(x['changed'] for x in manifest319),'screens':len(list((evidence319/'screens').glob('*.png'))),'nativeCompletedDownloads':len(list((evidence319/'native').glob('*/readback.json'))),'cold':[{k:row[k] for k in ['product','allLoadedSourcesCurrent','noStore','businessDifferences']} for row in cold319['products']]}
(docs319/'benchmarks.json').write_text(json.dumps(bench319,indent=2)+'\n')
(docs319/'README.md').write_text("""# Six product repairs, candidate 319

[Open the before/after gallery](index.html). [Complete source and byte sizes](source-files.json), [exact patch](source-changes.patch), [native benchmark results](benchmarks.json), and [neutral reviewer entry](REVIEWER-START.md).

This candidate follows the independent [315 report](../ordinary-cold-315/REPORT.md). Its original scores and first impressions remain sealed. This implementation report records measured behavior and does not assign a replacement score.

## Visible changes

| Product and state | Before | After |
| --- | --- | --- |
| Stillwork, first conversation at 320 × 568 | Heading competed with Save; the message field fell below the first view | Compact Save retains its complete accessible name; Name and Email share their existing row; the message starts at y390 and ends at y548 |
| Borrowed, 200% root/text/spacing draft at 320 | Restored-draft status broke into a vertical word column; footer occupied about 359 px | Status spans the available width; two actions share one row; footer is 187.8 px and keyboard focus remains visible |
| Borrowed, enlarged transfer menu | Menu began left of the viewport | Anchored to the full heading; x16–289, with its own scrolling and actual native export |
| Morrow, enlarged working view | 305 px usable document width expanded to 316 px; Compare text crossed the boundary | Document scroll width equals client width at 305 px, with no painted glyph overflow |
| Morrow, enlarged transfer menu | Header and menu competed for the narrow width | Menu x12–293; complete export/import text remains reachable by its actual internal scroll |
| MANRI, first 320 view and enlarged transfer | Last caption character wrapped alone; transfer menu started at x−149.6 | Balanced caption; transfer x32–273, complete actions operated |
| Bookshop, first 320 view | Price and reservation footer began below the viewport, around y570 | Cover and identity share the opening composition; price/reservation footer y314–369 |
| Bookshop, first reservation dialog | 100vw included the scrollbar gutter; dialog began at x−15 | Dialog uses its actual available width, x0–305; complete first reservation saved |

The first captures and intermediate animation frames remain in the evidence. Finished-state screenshots wait for the existing finite entrance animation and two paint frames without changing text, viewport or motion.

## Real text, default HTML and installed updates

Stillwork's actual whole-text insertion originally exported 899 characters for an 891-character input by adding eight line feeds. The existing input handler now preserves the full plain-text insertion, with its established Markdown serializer unchanged. Whole-text insertion, trusted system-clipboard paste, a normal Enter and additional typing, Undo/Redo, Save, reload and completed native downloads have direct complete-string comparisons in [the input record](../../../../evidence/v08/interface-refinement-319/stillwork-native-plain-input-corrected.json). [The first failure](../../../../evidence/v08/interface-refinement-319/stillwork-plain-input-first-failure.json) remains.

Borrowed's initial HTTP document now contains its actual default catalog: eight tool entries and 656 visible characters with JavaScript disabled. The normal application still restores the complete imported user workspace. [Default-rendered HTML and actual first-use observations](../../../../evidence/v08/interface-refinement-319/native-first-use-and-initial-html.json).

The installed-update exercise begins from the exact published 14e0c868 source with ten-minute HTTP asset caching and complete original native inputs. Borrowed and Frame initially received old script/style bodies in a new service-worker cache. The existing precache requests now reload the intended assets. All six final applications load response bodies directly equal to their intended source.

## Whole-browser cold continuation

All original Chrome and owned servers were closed, their processes absent and ports refused connections. The same profile was reopened with offline enabled before its first navigation. Every application loaded from its service worker, every unique no-store request with cache disabled and service-worker bypass failed, and every final loaded script/style body matched the candidate.

All six complete native exports equal the corresponding pre-close exports, excluding the root exportedAt field only. Raw navigator.onLine changed from false before first navigation to true after cached loading; those observed values remain unchanged. [Complete cold observations](../../../../evidence/v08/interface-refinement-319/whole-cold-final.json), [native inputs](reviewer-inputs/), [original input comparison](../../../../evidence/v08/interface-refinement-319/candidate-original-direct-comparison.json).

The preceding independent 315 run includes two genuinely empty restorations and new complete business for these six products. This candidate records the targeted fixes and a fresh complete cold continuation. A subsequent independent review receives its own neutral candidate entry and forms its own verdict.

## Cleanup

[Process and port receipt](../../../../evidence/v08/interface-refinement-319/final-process-cleanup.json): every owned Chrome/server is closed; controller exit 0 with output drained; ports26340–26359 closed. Disposable browser profiles were removed. Native downloads, actual response bodies, scripts, complete frozen before/after source and original observations are retained.
""")
pairs319=[]
for product319 in ['stillwork','manri','bookshop']:
 for width319 in [1440,390,320]:
  pairs319.append((product319+' · '+str(width319)+'px',product319+'-before-first-'+str(width319)+'.png',product319+'-after-first-'+str(width319)+'.png'))
pairs319.extend([
 ('Borrowed · enlarged pending draft','borrowed-before-draft-footer-failure.png','borrowed-settled-draft-footer-320.png'),
 ('Borrowed · enlarged transfer','borrowed-before-menu-failure.png','borrowed-settled-menu-320.png'),
 ('Morrow · enlarged work','morrow-before-reflow-failure.png','morrow-settled-reflow-320.png'),
 ('Morrow · enlarged transfer','morrow-before-menu-failure.png','morrow-settled-menu-320.png'),
 ('MANRI · enlarged transfer','manri-before-menu-failure.png','manri-settled-menu-320.png')])
sections319=[]
for title319,before319,after319 in pairs319:
 figures319=''.join('<figure><figcaption>'+label319+'</figcaption><a href="../../../../evidence/v08/interface-refinement-319/screens/'+file319+'"><img loading="lazy" src="../../../../evidence/v08/interface-refinement-319/screens/'+file319+'" alt="'+html.escape(title319+' '+label319)+'"></a></figure>' for label319,file319 in [('Before',before319),('After',after319)])
 sections319.append('<section><h2>'+html.escape(title319)+'</h2><div class="pair">'+figures319+'</div></section>')
(docs319/'index.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Productive UI · six product repairs 319</title><style>body{margin:0;background:#f3f1eb;color:#202b28;font:16px/1.5 system-ui}main{max-width:1280px;margin:auto;padding:48px 24px}h1{font-size:clamp(32px,5vw,64px);letter-spacing:-.05em;line-height:1.05}a{color:inherit}section{margin:64px 0}.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0}figcaption{margin-bottom:12px;font-weight:600}img{display:block;max-width:100%;height:auto;border:1px solid #d3d6d0}@media(max-width:680px){.pair{gap:12px}main{padding:24px 12px}}</style><main><p><a href="README.md">Measured results</a> · <a href="source-changes.patch">Source patch</a></p><h1>Six products.<br>Actual work, preserved.</h1><p>Matched before/after views and the native states that exposed each correction. Original independent verdicts remain sealed.</p>'+''.join(sections319)+'</main></html>')
print(json.dumps(bench319))
