from pathlib import Path
from datetime import datetime,timezone
import json,difflib,shutil

ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'docs/studies/squoosh/v08/iteration-7'
BEFORE=ROOT/'.artifacts/v08/squoosh-iteration-7-before'
AFTER=ROOT/'.artifacts/v08/squoosh-options'
r=json.loads((OUT/'verification.json').read_text())
assert r.get('passed'),r.get('failure','Final replay has not passed')
reg=json.loads((OUT/'registration.json').read_text())
pairs=[]
measurements=[]
for w,h in [(1440,900),(390,640),(320,568),(390,400),(320,360)]:
 records={v:next(x for x in r['matched'] if x['version']==v and x['viewport']==[w,h]) for v in ['before','after']}
 for state in ['resize','quality']:
  key=f'{w}x{h}-{state}'
  pairs.append({'id':key,'label':f'{w} × {h}: {state}','viewport':{'width':w,'height':h},'before':f'before-{key}.jpg','after':f'after-{key}.jpg'})
  measurements.append({'viewport':[w,h],'state':state,**{v:{'image':records[v][state]['image'],'preview':records[v][state]['preview'],'settings':records[v][state]['settings'],'outputs':records[v][state]['outputs'],'overflow':records[v][state]['overflow'],'fields':records[v]['fields'] if state=='resize' else {'quality':records[v]['qualityInput']}} for v in ['before','after']}})
for w,h in [(1440,900),(390,640)]:
 key=f'{w}x{h}-first-notice'
 pairs.append({'id':key,'label':f'{w} × {h}: actual first-install offline notice','viewport':{'width':w,'height':h},'before':f'before-{key}.jpg','after':f'after-{key}.jpg'})
for pair in pairs:
 for v in ['before','after']:assert (OUT/pair[v]).is_file()
(OUT/'comparison.json').write_text(json.dumps({'baseline':'iteration 6','candidate':'iteration 7','pairs':pairs},indent=2)+'\n')
(OUT/'measurements.json').write_text(json.dumps({'matched':measurements,'firstLaunchNotice':r['toast']},indent=2)+'\n')

source_files=[]
diff=[]
for rel in sorted(set(p.relative_to(BEFORE) for p in (BEFORE/'src').rglob('*') if p.is_file()) | set(p.relative_to(AFTER) for p in (AFTER/'src').rglob('*') if p.is_file())):
 a=BEFORE/rel;b=AFTER/rel
 old_bytes=a.read_bytes() if a.exists() else b''
 new_bytes=b.read_bytes() if b.exists() else b''
 if old_bytes==new_bytes:continue
 old=old_bytes.decode('utf-8');new=new_bytes.decode('utf-8')
 source_files.append(str(rel))
 for origin,destination in [(a,OUT/'source-before'/rel),(b,OUT/'source-after'/rel)]:
  if origin.exists():
   destination.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(origin,destination)
 for line in difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='a/'+str(rel),tofile='b/'+str(rel)):
  diff.append(line if line.endswith('\n') else line+'\n'+chr(92)+' No newline at end of file\n')
(OUT/'source.patch').write_text(''.join(diff))
completed=datetime.now(timezone.utc)
elapsed=(completed-datetime.fromisoformat(reg['startedAt'])).total_seconds()
run={'startedAt':reg['startedAt'],'completedAt':completed.isoformat(),'elapsedSeconds':round(elapsed,1),'kind':'Feedback-informed refinement','baseline':'frozen final iteration 6 source and build','sourceFiles':source_files,'inputFiles':reg['inputFiles'],'readProvenance':{'rereadThisIteration':['SKILL.md','references/refinement.md'],'readDuringPrecedingIterationAndRetained':['references/art-direction.md','references/typography.md','references/frontend-engineering.md','scripts/audit-interface.mjs'],'shippingInputCopy':'input/productive-ui/'},'reviewSource':'docs/reviews/v08/polish-cold-10/','comparisonPairs':len(pairs),'checks':len(r['checks']),'auditStates':len(r['audits']),'auditFindings':sum(len(x['findings']) for x in r['audits']),'pageErrors':r['errors'],'buildExitCode':0,'replayPassed':r['passed'],'downloads':r['downloads'],'preview':'http://127.0.0.1:5914','firstAttemptsRetained':['first-prototype/','first-replay/','second-replay/','aspect-probe.py','aspect-probe-result.txt','aspect-preservation.py','aspect-preservation-result.txt'],'scope':'Squoosh artifact source and this iteration folder; no git operations or review score edits.'}
(OUT/'run.json').write_text(json.dumps(run,indent=2)+'\n')
def wh(box):return f"{box['width']:.1f} × {box['height']:.1f}"
rows=[]
for m in measurements:
 if m['state']=='resize':
  rows.append(f"| {m['viewport'][0]} × {m['viewport'][1]} | {wh(m['before']['image'])} | {wh(m['after']['image'])} | {m['before']['preview']['height']:.0f} → {m['after']['preview']['height']:.0f} |")
downloads='\n'.join(f"| [{x['path']}]({x['path']}) | {x['format']} | {x['dimensions'][0]} × {x['dimensions'][1]} | {x['bytes']:,} |" for x in r['downloads'])
source_list='\n'.join('- `'+x+'`' for x in source_files)
readme=f"""# Squoosh — iteration 7

A feedback-informed repair of the two remaining Squoosh findings in [cold review 10](../../../../reviews/v08/polish-cold-10/review.md): useful image inspection while short-window settings are open, and unobstructed sample choices during the real first-install offline notification.

## Result

The 390 × 400 view now shows a **262.9 × 176.0 px image** with Resize or WebP Quality open; the 320 × 360 view shows **203.2 × 136.0 px**. Width and Height remain together as 44 px inputs, Quality remains editable with its slider and numeric field, and both output downloads remain reachable in one 50 px footer. The actual first-install notification overlaps **zero sample labels** at 1440 × 900 and 390 × 640.

The frozen cold review's 94/100 remains in its original ledger. These are measured repairs and a replay of the changed behavior.

| Viewport | Before: rendered image, px | After: rendered image, px | Preview region height, px |
| --- | --- | --- | --- |
{chr(10).join(rows)}

These dimensions describe the actual fitted canvas at WebP quality 60 and Resize 1280 × 857. [Measurements](measurements.json) also contain the Quality view and actual control rectangles. [Comparison manifest](comparison.json) contains all **{len(pairs)} matched pairs**; full raw results are in [verification.json](verification.json).

## Composition decision

We rendered two alternatives with the same image and controls at each short viewport:

- A side-by-side image/settings composition produced a 155.4 × 104.0 px image at 390 × 400 and 106.0 × 71.0 px at 320 × 360. The height field was obscured in the former and both size fields were obscured in the latter.
- A full-width image, a focused parameter region, and paired output bars produced a 262.9 × 176.0 px image and 203.2 × 136.0 px image, respectively. Both fields remained reachable.

The second option became the production implementation. [Prototype measurements](prototypes.json), [prototype script](prototype.py), and the six prototype screenshots preserve that decision. Prototype fit transforms were explicitly set for this layout comparison; the production replay uses the app's real Fit behavior.

## Changes

The short-height layout applies below 600 px wide and at most 480 px high.

1. Both output bars share the bottom 50 px row, each retaining its real byte count, format/name, disclosure, and 44 px download. The percentage saving is omitted from this short layout to prioritize actual sizes.
2. WebP's lossy Quality control is the first encoder parameter. In the short layout its label, slider, and numeric input occupy one 44 px row; the format selector occupies the existing header.
3. Width and Height appear together at the beginning of Resize. The enabled Resize toggle occupies the existing Edit header with the existing utility controls. Method, preset, aspect ratio, other resize options, palette, and encoder options remain in the same scroll region and keyboard order.
4. The same Resize form and dimension controls remain mounted in fixed DOM positions; CSS changes their visual order at the short breakpoint. Its unchecked aspect preference and entered dimensions survive transitions between compact and ordinary phone layouts.
5. The actual first-install offline notification uses the existing snackbar in a corner placement: top right on desktop and beneath the logo on mobile. The notification still announces offline readiness and has an explicit 44 px dismissal target.

### Tradeoff

At 390 × 400 and 320 × 360, the settings region is focused on one task at a time. Width/Height or Quality is immediately visible; additional parameters use the same scroll region. This exchanges simultaneous visibility of several secondary parameters for a much larger inspection image. Edit and the output disclosures continue to switch tasks; toolbar utilities retain their existing entry. At these short sizes the percentage-saving label is omitted, while both byte totals remain visible.

## Verification

The final replay passed **{len(r['checks'])} behavior checks**, **{len(r['audits'])} rendered audit states with zero findings**, and recorded **zero page errors**. The normal build exited 0.

- Matched Resize and Quality captures at 1440 × 900, 390 × 640, 320 × 568, 390 × 400, and 320 × 360.
- The short views verify actual image dimensions, both reachable 44 px size fields, Width → Height tab order, both reachable downloads, and zero horizontal overflow.
- Keyboard quality changes trigger real encodes; quality 0 and 60 inspection captures are saved for both short viewports.
- Fresh service-worker-enabled contexts at desktop and mobile each capture the actual once-per-context first-install notification. Both have an active service-worker controller and zero overlap with all sample labels and the upload control.
- Chosen 100% manual zoom and pan preserve exact scale/x/y through 390 × 400, 320 × 360, 1440 × 900, 320 × 568, and 390 × 640.
- Unlocked aspect ratio and 960 × 600 inputs persist through compact/normal phone transitions. The downloaded image decodes at those dimensions.
- Keyboard Fit restores automatic fitting. The compact Resize header can disable and re-enable Resize, returning focus to Width.

### Actual downloads

Each file was produced through the app's download control and decoded with Pillow.

| Artifact | Format | Decoded dimensions | Bytes |
| --- | --- | --- | --- |
{downloads}

## Provenance and reproduction

- Frozen baseline source/build: `.artifacts/v08/squoosh-iteration-7-before/`, copied before implementation.
- Shipping skill input: [input/productive-ui/](input/productive-ui/), {reg['inputFiles']} files.
- Core and refinement guidance were reread in this iteration; art direction, typography, frontend engineering, and the audit script had been read in the preceding iteration and were retained in this continuation. [Registration](registration.json) records the initial hypothesis and alternatives.
- Exact source changes: [source.patch](source.patch), [source-before/](source-before/), and [source-after/](source-after/).
- [verify.py](verify.py) starts one private baseline HTTP server, uses the current candidate on port 5914, closes its browser and private server, captures all states, downloads outputs, and writes [verification.json](verification.json).
- [build.txt](build.txt) and [replay.txt](replay.txt) preserve command output.
- [probe-notes.md](probe-notes.md) describes the failed prototype and first replay, retained alongside the successful results.
- [run.json](run.json) records elapsed time, actual counts, input/read provenance, and source scope.

To reproduce, apply the patch to a copy of the iteration 6 source, run `npm run build` in the Squoosh artifact, serve its build with the existing COOP/COEP headers on port 5914, and run `/home/nvidia/miniforge3/bin/python docs/studies/squoosh/v08/iteration-7/verify.py` from the Productive UI root. Keep the frozen baseline directory for the comparison server.

Elapsed wall time including prototype inspection, implementation, the failed replay, correction, and final replay: **{elapsed/60:.1f} minutes**.

## Changed source files

{source_list}
"""
(OUT/'README.md').write_text(readme)
notes="""# Iteration 7 probe record

## Initial tool-input failure

An early JavaScript template literal contained an unescaped TypeScript template expression and raised `ReferenceError: style is not defined` before the tool executed. The command was corrected. No source mutation occurred during that failed tool-input attempt.

## First composition prototype

The first focused-stack prototype omitted the named `bubble` and `download` CSS grid lines when combining the footer. This clipped the byte labels. The original script, measurements, and focused-stack screenshots remain in `first-prototype/`. The prototype was corrected to retain the named columns and both output sizes and downloads, then recaptured. The implementation uses the corrected structure.

## First complete replay

The first full replay completed all ten Resize/Quality comparisons, both real first-install notification comparisons, both short-screen WebP downloads, all twelve clean audit states, and manual zoom/pan preservation. It stopped on an immediate checkbox assertion after the desktop/phone transition. The complete script, raw report, build log, and screenshots remain in `first-replay/`.

The focused `aspect-probe.py` then showed a separate concrete state loss: unchecking Maintain aspect ratio worked, but crossing compact/normal phone layout boundaries restored it to checked. Its output is preserved in `aspect-probe-result.txt`. Moving an unkeyed Resize subtree remounted its local state. A stable `resize-controls` key was tried first. The second full replay still reproduced the state loss; its script, results, and logs remain in `second-replay/`. The final correction keeps Resize and its dimension group in fixed DOM positions and uses CSS ordering. The focused `aspect-preservation.py` probe verifies the unchecked preference survives both transitions; its successful output is retained.

The replay was also corrected to reopen the actual settings/Edit region after the desktop/phone roundtrip and assert keyboard focus before pressing Space. It now waits for the resulting checked state rather than inspecting it immediately after the key event. The final replay verifies that the unlocked preference and 960 × 600 entered dimensions survive both layout transitions and that the resulting downloaded image decodes at 960 × 600.

## Packaging correction

The first packaging pass tried to decode unchanged binary image assets as UTF-8 and stopped with UnicodeDecodeError. The final packaging pass compares file bytes first and decodes changed text sources for the patch. The product replay had already passed all 13 behavior checks and 12 audits.

The first source patch omitted the no-final-newline marker for the generated CSS declaration, joining its last line to the next file header. The original patch and dry-run result remain in `first-patch/`. The patch writer now preserves that standard marker; the final source patch passes `patch --dry-run` against the frozen baseline.

No review scores were changed.
"""
(OUT/'probe-notes.md').write_text(notes)
print(json.dumps({'pairs':len(pairs),'sourceFiles':source_files,'checks':len(r['checks']),'audits':len(r['audits']),'downloads':r['downloads'],'elapsedMinutes':round(elapsed/60,1)},indent=2))
