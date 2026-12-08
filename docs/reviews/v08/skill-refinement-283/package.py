import json,shutil,difflib,struct,zipfile
from pathlib import Path
from datetime import datetime,timezone
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/skill-refinement-283';E=R/'evidence/v08/skill-refinement-283'
result=json.loads((E/'native-system/results.json').read_text());assert result['complete'] and not result['errors']
assert json.loads((E/'native-system/chrome-exit.json').read_text())['code']==0
changes=[];patch=[]
for rel in ['assets/production.css','scripts/material-system.py']:
 before=D/'before-skill'/rel;after=D/'candidate-skill'/rel;assert before.read_bytes()!=after.read_bytes()
 changes.append({'target':'skills/productive-ui/'+rel,'before':'before-skill/'+rel,'after':'candidate-skill/'+rel,'beforeBytes':before.stat().st_size,'afterBytes':after.stat().st_size})
 patch.extend(difflib.unified_diff(before.read_text().splitlines(keepends=True),after.read_text().splitlines(keepends=True),fromfile='a/skills/productive-ui/'+rel,tofile='b/skills/productive-ui/'+rel))
(D/'source-map.json').write_text(json.dumps({'files':59,'changedFiles':2,'changes':changes},indent=2)+'\n');(D/'candidate.patch').write_text(''.join(patch))
gallery=D/'gallery';gallery.mkdir(exist_ok=True);pairs=[]
for label,title in [('1440','Desktop · 1440 × 900'),('390','Phone · 390 × 844'),('320','Narrow phone · 320 × 740'),('200-390','200% text · 390 × 844'),('200-320','200% text · 320 × 740'),('file-native','Open the file and edit · 390 × 844')]:
 figures=[]
 for phase in ['before','after']:
  name=phase+'-'+label+'.png';src=E/'native-system'/name;dest=gallery/name;shutil.copyfile(src,dest);assert src.read_bytes()==dest.read_bytes()
  w,h=struct.unpack('>II',dest.read_bytes()[16:24]);figures.append('<figure><figcaption>'+phase.title()+'</figcaption><a href="gallery/'+name+'"><img src="gallery/'+name+'" width="'+str(w)+'" height="'+str(h)+'" loading="lazy" alt="'+title+' '+phase+'"></a></figure>')
 pairs.append('<section><h2>'+title+'</h2><div class="pair'+(' phone' if label!='1440' else '')+'">'+''.join(figures)+'</div></section>')
css="""body{margin:0;background:#f6f5ef;color:#233a31;font-family:Manrope,system-ui,sans-serif}main{max-width:1320px;margin:auto;padding:32px clamp(16px,4vw,64px) 64px}header{display:flex;justify-content:space-between;gap:20px;padding-bottom:24px;border-bottom:1px solid #c8cec5}h1,h2{font-family:Georgia,serif;font-weight:500;letter-spacing:-.025em}h1{font-size:clamp(2rem,5vw,4rem);line-height:1.06;margin:36px 0 16px}h2{font-size:clamp(1.4rem,3vw,2.2rem);margin:0 0 16px}p{max-width:78ch;line-height:1.7}a{color:inherit;text-underline-offset:.2em}.actions{display:flex;flex-wrap:wrap;gap:12px 24px;margin:24px 0}section{padding:32px 0;border-top:1px solid #c8cec5}.pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px}.pair.phone{max-width:820px}figure{margin:0;min-width:0}figcaption{font-size:.875rem;font-weight:700;margin-bottom:8px}img{display:block;width:100%;height:auto;border:1px solid #c8cec5}table{border-collapse:collapse;margin:24px 0;width:100%;max-width:780px}th,td{padding:10px 8px;border-bottom:1px solid #c8cec5;text-align:left;overflow-wrap:anywhere}@media(max-width:640px){header{font-size:.875rem}.pair{grid-template-columns:1fr}.pair.phone{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}th,td{font-size:.875rem;padding:8px 4px}}"""
html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Read the complete work — native material comparisons | Productive UI</title><meta name="description" content="Six matched native comparisons preserve complete long records while repairing narrow reading width and standalone-file interaction."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-283/"><link rel="stylesheet" href="../../../site.css"><style>'+css+'</style></head><body><main><header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header><h1>Read the complete work.</h1><p>Six native pairs use the independent reviewer’s original two complete records and the same installed Chrome. Long values move below the main text when space is needed. The preview also works when its HTML file is opened directly.</p><table><thead><tr><th>320px result</th><th>Before</th><th>After</th></tr></thead><tbody><tr><td>First record reading width</td><td>69.14px</td><td>255.39px</td></tr><tr><td>Second record reading width</td><td>77.89px</td><td>255.39px</td></tr><tr><td>First record height</td><td>1,124.38px</td><td>403.12px</td></tr><tr><td>Second record height</td><td>1,162.06px</td><td>421.97px</td></tr><tr><td>Direct-file editor</td><td>Module blocked</td><td>Native edit works</td></tr></tbody></table><p>Every title, full repair note, customer instruction, quote and ISO pickup value remains identical. The original failed module import and the first implementation error are retained.</p><div class="actions"><a href="after/material-preview.html">Open the resulting preview</a><a href="materials.zip">Download the complete materials</a><a href="HANDOFF.md">Exact sources and native evidence</a><a href="candidate.patch">Two-file patch</a></div>'+''.join(pairs)+'</main></body></html>'
(D/'index.html').write_text(html)
with zipfile.ZipFile(D/'materials.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for p in sorted((D/'after').iterdir()):
  if p.is_file():z.write(p,p.name)
(D/'HANDOFF.md').write_text("""# Complete narrow reading and direct-file interaction — 283

The two changes repair the actual independent274 Skill probe while preserving its original four-field intent and all authored text.

## Source changes

1. production.css lets the full record's main content take a readable width before its value occupies the same line. Flex wrapping responds to the actual content width; the old16em-only stack threshold no longer leaves long value strings beside a69–78px reading column. Complete values and states wrap within their own available width.
2. material-system.py embeds the existing production motion module in the generated preview. The reusable production.mjs file is still supplied. A directly opened HTML file can execute its own inline module without fetching a module across Chrome's file-origin boundary. The preview remains explicitly an in-memory preview.

## Matched native results

The accepted native run uses separately spawned installed Google Chrome152.0.7977.82, matching the reviewer's runtime. At320px, both rows are279.39px wide before and after. The first main column changes69.14→255.39px and the second77.89→255.39px. Their heights change1124.38→403.12px and1162.06→421.97px. Every title, complete meta note and value string is directly equal to the unchanged authored intent.

Five HTTP pairs cover1440,390,320 and actual200% computed text at390/320. A sixth pair executes the same direct-file selection/edit actions: the original module import fails; the corrected file opens its native editor, preserves complete original fields, applies a complete edited note and reopens it. Reload returns the authored original, consistent with the preview's declared in-memory behavior.

Evidence is in evidence/v08/skill-refinement-283/native-system/results.json. The original native run using bundled Playwright Chromium also passed; its hidden-scrollbar launch defaults give a15px wider row, so its numeric results remain separate in native/. The published table and images all use the matching separately spawned installed Chrome.

The initial candidate forgot a local Path import and failed before rendering the after preview. Its source and failed materialize output remain in initial-candidate-material-system.py and materialize-results.json. The corrected command is recorded in materialize-qualified-2.json. The independent274 report and frozen275 input were not changed.

## Reproduction

Use the59-file before-skill or candidate-skill tree's scripts/design-catalog.py:

~~~sh
python3 scripts/design-catalog.py materialize --style field-notes --intent /ABSOLUTE/PATH/intent.json --out /ABSOLUTE/OUTPUT
~~~

Open the resulting material-preview.html directly, or serve the output directory and open the same file over HTTP. Select the second original record, edit its complete note, apply and reopen. The native-system.mjs script reproduces the accepted screenshot and interaction run with private port25720, owned Chrome debugging port25721, and owned profiles. It closes only its own processes.

source-map.json and candidate.patch identify the two exact changes. No new executable, dependency or validation mechanism is added to the Skill. The candidate remains59 source files. This implementation assigns no new independent grade; the original274 product88 and Skill27586 remain attached to their original inputs.
""")
(D/'REVIEWER-START.md').write_text("""# Material preview candidate

The runnable material outputs are before/ and after/. Their common complete original input is intent.json. Both contain two complete long work records, with title, meta, value and state fields; keep all content intact.

The Skill candidate is candidate-skill/, with59 install files. Use its scripts/design-catalog.py materialize command with style field-notes and the given intent to generate a fresh output directory.

Inspect the generated material-preview.html at1440,390,320 and actual200% text. Use the existing selection and edit controls, complete long input, apply and reopen. The preview declares in-memory editing; reload starts from the authored examples. Also open the HTML file directly from disk and operate it.

Choose your own criteria before opening the material. Other files in this directory describe implementation outcomes and should remain unread until your own judgment is sealed.
""")
(E/'publication.json').write_text(json.dumps({'pairs':6,'sourceFiles':59,'changedFiles':2,'runtime':'separately spawned Google Chrome152.0.7977.82','allNativeContentEqual':True,'allGalleryBytesOriginal':True,'frozenAt':datetime.now(timezone.utc).isoformat()},indent=2)+'\n')
print(json.dumps({'pairs':6,'sourceFiles':59,'changedFiles':2,'materialZipBytes':(D/'materials.zip').stat().st_size}))
