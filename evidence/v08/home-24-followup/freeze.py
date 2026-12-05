from pathlib import Path
from datetime import datetime, timezone
import json, shutil, difflib, subprocess
repo=Path('/home/nvidia/ping/productive-ui')
out=repo/'docs/reviews/v08/release-checks/home-24'
raw=repo/'evidence/v08/home-24-followup'
owned=['docs/demo/demo.js','docs/demo/v08.css','docs/demo/index.html','docs/demo/sw.js']
for rel in owned:assert (repo/rel).read_bytes()==(out/'source-after'/rel).read_bytes(),rel
syntax=subprocess.run(['node','--check','docs/demo/demo.js'],cwd=repo,capture_output=True,text=True)
assert syntax.returncode==0,syntax.stderr
geometry=json.loads((raw/'geometry.json').read_text())
fonts=[r for p in (raw/'attempt-01').glob('*-2x-fonts.json') for r in json.loads(p.read_text())]
metrics=[]
for scale in [1,2]:
    pair={r['version']:r for r in geometry if r['viewport']=={'width':390,'height':420} and r['scale']==scale}
    before=pair['before']['regions']['.document-content']
    after=pair['after']['regions']['.document-content']
    metrics.append({'viewport':'390x420','textScale':scale,'beforeTop':before['y'],'afterTop':after['y'],'beforeHeight':before['height'],'afterHeight':after['height'],'heightGainPercent':round((after['height']/before['height']-1)*100,2)})
measurement=out/'measurement'
measurement.mkdir(exist_ok=True)
for source,target in [
 ('attempt-01/before-390x420-2x-tail.png','before-short-2x.png'),
 ('attempt-01/after-390x420-2x-tail.png','after-short-2x.png'),
 ('final-short-2x-actions.png','document-actions-short-2x.png'),
 ('draft-list-after-reload.png','draft-list-after-reload.png')]:
    shutil.copy2(raw/source,measurement/target)
(measurement/'results.json').write_text(json.dumps({'observedMetrics':metrics,'geometryStates':len(geometry),'horizontalOverflowStates':sum(r['overflow']!=0 for r in geometry),'elementFontObservations':len(fonts),'fontScalingMethod':'Every HTMLElement including html; each computed font size and numeric line height set to exactly twice its own baseline before measuring. Native normal line heights are recorded separately.','source':str(raw.relative_to(repo))},indent=2)+'\n')
(out/'owned.patch').write_text(''.join(''.join(difflib.unified_diff((out/'source-before'/r).read_text().splitlines(True),(out/'source-after'/r).read_text().splitlines(True),fromfile='a/'+r,tofile='b/'+r)) for r in owned))
(out/'README.md').write_text("""# Home 24 — recover writing and give the document room

Home 23 lost an unsaved new document on reload. Its phone editor also placed workspace navigation, document actions and formatting in three stacked rows. [The independent review](../../ordinary-cold-22/first-verdict.md) remains frozen.

## Changed behavior

An explicit Save keeps its meaning. The existing local store now retains unsaved working copies alongside saved notes; creating, editing, switching records and writing an inbox reply preserve those copies. Reload restores the selected draft with its unsaved state. Saving document B leaves document A's draft intact. Undo after reload returns an existing record to its saved content, or a new draft to its blank starting point. A pending note says Draft in the existing list metadata; Save returns that metadata to its edited time.

On a phone, an opened document has one contextual row: Back, Undo, Save and Document actions. Back returns to the notes and workspace navigation. Formatting, outline, preview, New and import/export use the existing actions menu. Choosing formatting or an outline item returns to the document. The normal Save confirmation clears when that menu opens; failure feedback and actionable Undo remain available.

The desktop composition and original document content are retained.

## Matched short-phone comparison

The same original reviewer-authored title and four-paragraph document were imported through the visible UI. Viewport: 390 × 420, device scale factor 1.

| Text size | Document height before | Document height after | Gain |
| --- | ---: | ---: | ---: |
| Normal | 270 px | 361 px | 33.70% |
| Exact 2× | 246.5 px | 355 px | 44.02% |

Before:

![Home 23 at the same document tail, exact 2x text](measurement/before-short-2x.png)

After:

![Home 24 at the same document tail, exact 2x text](measurement/after-short-2x.png)

[Machine-readable measurements](measurement/results.json). The document begins at y=172.5 before and y=64 after at exact 2×. All 20 matched desktop/phone states had zero document horizontal overflow. Individual font and numeric line-height observations are retained with the raw evidence.

## Actual operation evidence

- The original reviewer download imported exactly into both versions.
- The same unsaved new document disappeared after reload in Home 23 and recovered exactly in Home 24.
- New-draft Undo, saving a different document, an inbox reply draft, offline edit/reload/Save, restored existing-note Undo, and a new context importing the actual downloaded file all completed.
- Formatting and outline were operated through the mobile menu, returned to the editor and preserved the original document through Undo.
- A draft stayed marked in the list after reload; explicit Save cleared that pending label.
- The maintained workspace verification completed 21 checks with zero failures. A final, localized draft-label replay followed the label addition.

[Source before](source-before/docs/demo/demo.js), [source after](source-after/docs/demo/demo.js), and [owned patch](owned.patch). [Raw operations and browser artifacts](https://github.com/susuky/productive-ui/tree/main/evidence/v08/home-24-followup) retain the original failed probe: it attempted to read innerText from a closed native details menu. The follow-up opened Document actions and read the visible status. Application source was unchanged for that probe correction.

Independent review of Home 24 is pending. No score is assigned by this implementation report.
""")
# Correct the gain with the actual computed value rather than a rounded handwritten claim.
readme=out/'README.md'
text=readme.read_text().replace('44.02%',f"{metrics[1]['heightGainPercent']:.2f}%")
readme.write_text(text)
freeze={'frozenAt':datetime.now(timezone.utc).isoformat(),'baselineCommit':'7be558d473c33377634a8820382b47b574acd056','candidate':'Home 24','sourceFiles':owned,'syntaxExit':syntax.returncode,'independentVerdict':'pending','measurements':metrics,'preservedOriginalReview':'docs/reviews/v08/ordinary-cold-22/first-verdict.md'}
assert not (out/'freeze.json').exists()
(out/'freeze.json').write_text(json.dumps(freeze,indent=2)+'\n')
extra=owned+['scripts/verify-demo.mjs','skills/productive-ui/references/frontend-engineering.md','docs/measurements.json']
extra+=subprocess.run(['git','diff','--name-only','--','docs/assets'],cwd=repo,capture_output=True,text=True,check=True).stdout.splitlines()
extra+=['docs/assets/'+name for name in ['inbox-before.png','inbox-after.png','inbox-mobile.png','editor-before.png','editor-after.png','editor-mobile.png','analytics-before.png','analytics-after.png','analytics-mobile.png']]
paths=sorted({str(p.relative_to(repo)) for folder in [out,raw] for p in folder.rglob('*') if p.is_file()}|{r for r in extra if (repo/r).exists()})
manifest={'createdAt':datetime.now(timezone.utc).isoformat(),'stageFiles':paths,'candidate':'Home 24','independentVerdict':'pending'}
(out/'staging-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'frozen':freeze['frozenAt'],'paths':len(paths),'fonts':len(fonts),'metrics':metrics},ensure_ascii=False))
