import json,shutil,zipfile,subprocess,difflib,html
from datetime import datetime,timezone
v=json.loads((E288/'visual-native-1.json').read_text());c=json.loads((E288/'continuity-1/report.json').read_text());assert v['status']=='passed' and c['status']=='passed'
shutil.copytree(D288/'source',D288/'frozen-source')
for p in (D288/'frozen-source').iterdir():p.chmod(0o444)
apply_dir=W288/'patch-apply';shutil.copytree(D288/'before-source',apply_dir)
for p in apply_dir.iterdir():p.chmod(0o644)
receipts=[]
for dry in [True,False]:
 argv=['patch','--directory',str(apply_dir),'-p1','--input',str(D288/'source.patch')]+(['--dry-run'] if dry else [])
 r=subprocess.run(argv,capture_output=True,text=True);receipts.append({'dryRun':dry,'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr});assert r.returncode==0
mapping=[]
for p in sorted((D288/'frozen-source').iterdir()):
 before=(D288/'before-source'/p.name).read_bytes();after=p.read_bytes();assert (apply_dir/p.name).read_bytes()==after
 mapping.append({'file':p.name,'beforeBytes':len(before),'afterBytes':len(after),'changed':before!=after,'patchRecreatedExactBytes':True})
(E288/'source-application.json').write_text(json.dumps({'files':mapping,'patchApplication':receipts},ensure_ascii=False,indent=2)+'\n')
with zipfile.ZipFile(D288/'candidate-source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted((D288/'frozen-source').iterdir()):z.write(p,p.name)
(D288/'freeze.json').write_text(json.dumps({'frozenAt':datetime.now(timezone.utc).isoformat(),'source':'frozen-source','baseline':'../shoe-refinement-281/frozen-source','files':mapping,'sourceArchive':'candidate-source.zip','nativeComparisonPairs':10,'additionalNativeScreens':1,'continuityDownloads':len(c['downloads']),'continuityStatus':c['status']},indent=2)+'\n')
(D288/'REVIEWER-START.md').write_text('''# 履修所 — reviewer start

## Brief

「幫我做一個小型修鞋店每天會用的店務工具。我要記下客人的鞋、原始照片、要修什麼、報價和取件時間，知道哪些還沒修好、哪些可以通知客人，手機也要好用。外觀和操作由妳決定。」

## Application

Frozen source: `/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-288/frozen-source`.

No dependency installation or build is needed. Start `server.cjs` with the provided Node executable and an unused allocated PORT. Open that localhost address with a new browser profile.

```bash
PORT=25842 /home/nvidia/.nvm/versions/node/v24.15.0/bin/node /home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-288/frozen-source/server.cjs
```

## Native input files

`/home/nvidia/ping/productive-ui/docs/reviews/v08/shoe-refinement-288/reviewer-inputs`

- native-work.json — complete native workspace.
- records.json — original fictional customer text.
- lin-oxford-original.png and chou-canvas-original.png — complete original synthetic shoe-condition illustrations.
- Corresponding SVG sources and media-provenance.md.

The application's 資料 dialog imports the native workspace. A new empty profile can also be used for manual intake with the supplied records and original PNG files.
''')
gallery=D288/'gallery';gallery.mkdir()
for record in v['screens']:shutil.copy2(E288/record['file'],gallery/record['file'])
labels=['empty-1440','empty-390','empty-320','working-1440','working-390','working-320','text200-1440','text200-390','text200-320','keyboard-filter']
sections=[]
for label in labels:
 sections.append('<section><h2>'+html.escape(label)+'</h2><div class="pair">'+''.join('<figure><figcaption>'+side.title()+'</figcaption><a href="gallery/'+side+'-'+label+'.png"><img loading="lazy" src="gallery/'+side+'-'+label+'.png" alt="'+side+' '+label+'"></a></figure>' for side in ['before','after'])+'</div></section>')
extra=['01-complete-import.png','03-native-touch-ready320.png','06-complete-pending.png','10-cold-reopen.png','13-offline-new-saved.png','16-fresh-complete-work.png','18-fresh-next-saved.png','21-final-offline-return.png']
for f in extra:shutil.copy2(E288/'continuity-1'/f,gallery/f)
sections.append('<section><h2>Continued native work</h2><div class="work">'+''.join('<figure><img loading="lazy" src="gallery/'+html.escape(f)+'" alt="'+html.escape(f[:-4])+'"><figcaption>'+html.escape(f[:-4])+'</figcaption></figure>' for f in extra)+'</div></section>')
(D288/'gallery.html').write_text('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>履修所 native before / after — 288</title><style>body{margin:0;background:#f4f1e9;color:#24382e;font:16px/1.6 system-ui,sans-serif}main{max-width:1440px;margin:auto;padding:24px}h1{font-size:2rem;line-height:1.2}section{margin:40px 0}.pair,.work{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}figure{margin:0;min-width:0}img{display:block;max-width:100%;height:auto;border:1px solid #c7ccbf}figcaption{margin-bottom:8px;font-weight:650;overflow-wrap:anywhere}a{color:#214b3d}p{max-width:80ch}@media(max-width:760px){main{padding:16px}.pair,.work{grid-template-columns:1fr}}</style></head><body><main><h1>履修所 · native before / after</h1><p>Ten matched pairs from installed Chrome, complete original customer work, and text-only 200% at unchanged CSS widths. Original screenshots are unaltered. Full original photos, both drafts, stage history, native exports, offline work and fresh-install continuation were exercised.</p><p><a href="candidate-source.zip">Complete candidate source</a> · <a href="HANDOFF.md">Methods and results</a></p>'''+''.join(sections)+'</main></body></html>')
(D288/'HANDOFF.md').write_text('''# Shoe workflow refinement 288

Frozen candidate: `frozen-source/`. Baseline: complete frozen 281 source. Sealed independent 286 product assessment remains unchanged.

## Changes

- One first-use intake canvas; the empty queue and duplicate detail prompt no longer compete.
- Existing stage controls remain reachable at the viewport bottom while full repair work, customer commitments, original photos and history remain in the same document.
- Existing ticket header holds adjacent-ticket navigation; users can continue directly to another full record.
- Category activation preserves native keyboard focus; after 全部, Tab continues to search.
- Brand mark uses text-relative dimensions, retaining the complete glyph at text-only 200%.

Three source files changed: app.js, styles.css and sw.js. All six candidate files were reconstructed exactly by applying the published patch to a copy of the complete baseline. No hashes or integrity mechanism added.

## Native before / after

Ten matched pairs, plus an additional adjacent-ticket frame. Installed Chrome; 1440, 390 and 320 CSS widths. Text enlargement doubles each actual computed font size with an external stylesheet, without zoom or transform. All 18 observed layouts have no horizontal page overflow.

| Condition | Before action top | After action top | After fully visible |
|---|---:|---:|---|
| 390 × 844 | 868.25 px | 788.81 px | Yes |
| 320 × 844 | 950.06 px | 788.81 px | Yes |
| 390 × 844, text 200% | 2670.33 px | 745.63 px | Yes |
| 320 × 844, text 200% | 3146.95 px | 745.63 px | Yes |

Repair and customer-commitment text are directly equal to the complete input in each matched populated condition. The old category click left focus on BODY and next Tab returned to the first category. The candidate retains focus on the activated category and continues to search.

## Complete native continuation

Fifteen completed native Chrome downloads, with actual download-completion events and original file bytes retained. Full initial two records and two drafts imported/exported exactly. A trusted native touch marks work ready at 320; Undo restores complete prior history, fields and drafts. Saving the complete pending first record retains the second draft. A following no-op Save adds no history or other stored change.

The entire Chrome process and HTTP server were closed, then restarted. Complete records, remaining draft and next record number matched the previous native export. The next restart set offline before first navigation and stopped the HTTP server; the service-worker-bypassed network probe returned net::ERR_INTERNET_DISCONNECTED. A complete third record, full original photo and all original fields were saved offline. A fresh browser profile imported that full export and created a complete fourth record. Another whole-browser, server-stopped offline restart retained four records, one original pending draft and next number 5 exactly.

Both original PNGs were downloaded through native photo views and directly compared with their full source bytes. Fresh-install originals and the offline original were downloaded again. Runtime profiles, native download working directories and installed dependencies remain outside the public package.

## Evidence and review

- [Raw comparison gallery](gallery.html)
- [Complete six-file source archive](candidate-source.zip)
- [Source patch](source.patch)
- [Native inputs](reviewer-inputs/native-work.json)

Detailed original observations are in `evidence/v08/shoe-refinement-288/visual-native-1.json`, `source-application.json` and `continuity-1/report.json`, with original exports, PNGs and failure/log receipts alongside them. Candidate has no new independent grade yet. Only the neutral REVIEWER-START.md should be supplied to a fresh reviewer.
''')
print(json.dumps({'frozen':True,'files':len(mapping),'changed':[x['file'] for x in mapping if x['changed']],'pairs':10,'nativeDownloads':len(c['downloads']),'resources':c['resources']},ensure_ascii=False))
