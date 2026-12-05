from pathlib import Path
from datetime import datetime, timezone
import json, shutil, difflib
ROOT=Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/studies/plain-brief-pottery/refinement-6'
RAW=ROOT/'evidence/v08/plain-brief-pottery-refinement-6'
ops=json.loads((RAW/'operations.json').read_text())
matrix=json.loads((RAW/'matched-matrix.json').read_text())
disclosure=json.loads((RAW/'long-title-disclosure.json').read_text())
assert len(matrix)==20 and ops['allPriorRecordsRetained'] and ops['offlineReadback'] and ops['freshVisibleImportAndActualDownloadExact']
assert disclosure['keyboardOpenAndClose'] and disclosure['fullTextExact']
after=RAW/'source-after/app'
assert not after.exists()
shutil.copytree(DOC/'app',after)
patch=[]
for name in ['index.html','app.js','styles.css','sw.js']:
    left=(RAW/'source-before/app'/name).read_text().splitlines(True)
    right=(after/name).read_text().splitlines(True)
    patch.extend(difflib.unified_diff(left,right,fromfile='refinement-5/app/'+name,tofile='refinement-6/app/'+name))
(RAW/'source.patch').write_text(''.join(patch))
pairs=[]
for width,height in [(1440,900),(1024,768),(390,844),(320,568),(390,420)]:
    for double in [False,True]:
        selected={r['version']:r for r in matrix if r['viewport']=={'width':width,'height':height} and r['doubled']==double}
        pairs.append({'viewport':str(width)+'×'+str(height),'text':'2×' if double else 'normal','rosterBefore':round(selected['before']['roster']['y'],2),'rosterAfter':round(selected['after']['roster']['y'],2),'documentOverflowAfter':selected['after']['horizontalOverflow'],'monthFitsAfter':selected['after']['nextMonthInsidePane']})
(RAW/'matched-summary.json').write_text(json.dumps(pairs,ensure_ascii=False,indent=2)+'\n')
rows='\n'.join('| '+r['viewport']+' | '+r['text']+' | '+str(r['rosterBefore'])+' | '+str(r['rosterAfter'])+' |' for r in pairs)
readme="""# 土間 — refinement 6

[Open the working pottery register](app/) · [Prior delivered version](../refinement-5/app/) · [Original independent review](../../../reviews/v08/ordinary-cold-21/verdict.md)

The course register places enrolment next to the selected course, keeps capacity with its existing date/time context, and brings the roster closer to the title. A warm clay selection, serif heading, compact course ledger and stronger text establish a recognizable pottery-workshop character.

Long course names open in place from their native disclosure. The default two-line title keeps the roster reachable; Enter opens the complete original text and Enter closes it. Existing roster-note disclosures show one line and open the complete note in the same cell. Number cells remain a single horizontal number. The month arrows stay inside the course pane at enlarged text.

## Same data, before and after

Both versions import the actual independent review's downloaded file through the visible import action: seven courses and 25 people. Their downloaded class arrays remain exactly equal. The new candidate then adds a long note, saves the waiting enrolment, reloads offline, and imports the actual resulting download in a fresh browser context. Every prior record and the new record remain present.

The measurement below uses that same authored long course name, a page scrolled to its top, the same browser and viewport. Coordinates are document-space CSS pixels for the roster's top edge.

| Viewport | Text | Prior roster y | New roster y |
|---|---|---:|---:|
"""+rows+"""

## Operated evidence

- Twenty matched states: five viewports, normal and doubled text, both versions.
- Every HTML element, including the root, receives exactly twice its measured font size. Every numeric line height is doubled; native normal line heights are recorded as nonnumeric. The matrix retains 2,485 font observations and zero mismatches.
- All ten final states have no document horizontal overflow, keep the month controls inside their pane, and preserve each roster number on one line.
- Actual next/previous-month clicks complete at 1024×768 with doubled text.
- The 320×568 doubled-text title opens and closes with the keyboard; its complete visible text equals the original course name.
- A 75-character existing note opens fully. The new long note survives offline reopening and actual fresh import/download.
- No runtime errors were recorded.

The first candidate's passing operation run is retained under attempt-1. Its long enlarged title placed the roster too far down; the second candidate adds the in-place disclosure and retains the first screenshots, script, logs and source. The original independent review and original benchmark are unchanged. This implementation assigns itself no reviewer score.

[Matched screenshots, raw measurements and scripts](https://github.com/susuky/productive-ui/tree/main/evidence/v08/plain-brief-pottery-refinement-6) · [Source patch](https://github.com/susuky/productive-ui/blob/main/evidence/v08/plain-brief-pottery-refinement-6/source.patch)

Run the checked-in verify-refinement.py with Playwright and the project docs server at port 5840 to repeat the visible input, export, offline and fresh import sequence.
"""
(DOC/'README.md').write_text(readme)
record={'frozenAt':datetime.now(timezone.utc).isoformat(),'sourceVersion':'refinement-6','baseline':'refinement-5','input':'evidence/v08/ordinary-cold-21/downloads/P-1796471307638-__-____-2026-12-05.json','originalCourses':7,'originalPeople':25,'matrixStates':20,'fontObservations':ops['fonts'],'priorRecordsExact':True,'offlineAndFreshImport':True,'titleKeyboardOpenCloseFullText':True,'reviewerScore':None}
(DOC/'provenance.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
(RAW/'freeze.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
files=[str(p.relative_to(ROOT)) for base in [DOC,RAW] for p in base.rglob('*') if p.is_file()]
(DOC/'staging-manifest.json').write_text(json.dumps({'filesToStage':sorted(files+[str((DOC/'staging-manifest.json').relative_to(ROOT))])},indent=2)+'\n')
print('P6_FROZEN',json.dumps(record,ensure_ascii=False), 'files',len(files)+1)
