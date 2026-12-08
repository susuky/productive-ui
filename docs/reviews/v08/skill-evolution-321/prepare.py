from pathlib import Path
import json, shutil, subprocess, difflib
root321=Path('/home/nvidia/ping/productive-ui')
docs321=root321/'docs/reviews/v08/skill-evolution-321'
evidence321=root321/'evidence/v08/skill-evolution-321'
package321=root321/'skills/productive-ui'
docs321.mkdir(parents=True,exist_ok=True);evidence321.mkdir(parents=True,exist_ok=True)
paths321=['references/measure.md','references/frontend-engineering.md']
subprocess.run(['git','diff','--exit-code','--']+[str(Path('skills/productive-ui')/p) for p in paths321],cwd=root321,check=True,stdout=subprocess.DEVNULL)
if (docs321/'before').exists() or (docs321/'after').exists():raise RuntimeError('Frozen package already exists')
shutil.copytree(package321,docs321/'before',ignore=shutil.ignore_patterns('__pycache__'))
measure321=package321/paths321[0]
text321=measure321.read_text()
needle321='Compare clipped geometry, sampled pointer reachability, record counts, text size, and horizontal page overflow at the same viewport, zoom, data and scroll position.'
replacement321=needle321+' Compare document scroll width with its client width, and record window inner width separately: the scrollbar gutter is unavailable layout space. Inspect the painted text inside a control as well as its box; a fitting button can still have an overflowing label.\n\nFor a finished-state screenshot, let existing finite entrance animations finish and allow the browser to paint. Retain the first capture if it caught an unfinished frame. Keep the viewport, text sizes and motion behavior unchanged while qualifying the capture.'
assert text321.count(needle321)==1
measure321.write_text(text321.replace(needle321,replacement321))
frontend321=package321/paths321[1]
text321=frontend321.read_text()
needle321='For an image, canvas, diagram, or zoomable document, replay the main action with inputs that differ in intrinsic size and aspect ratio.'
insert321='When changing rich-text input, exercise each affected entry path with the complete same prose: whole-text insertion, the system clipboard and native paste shortcut, and normal typing with Enter. Read the resulting editor value and the actual native export; compare paragraph boundaries and Unicode directly. Perform Undo/Redo, Save and reload on the changed path. Keep this check alongside the existing serializer so fixing one input method preserves the document’s established formatting.\n\n'
assert text321.count(needle321)==1
text321=text321.replace(needle321,insert321+needle321)
needle321='Also upgrade a previously used browser with its complete work and fresh HTTP cache still present. Observe the actual new application code after the new worker takes control, then reopen offline and continue the pending work. A new Cache Storage name can still be filled with old HTTP-cached files: Bookshop, MANRI and Morrow reproduced this with a ten-minute asset cache. Fetch current precache entries during installation, for example with `new Request(url, {cache: "reload"})` in the existing list, then verify both the update and offline continuation. Keep the old-source reproduction with the exact fix.'
replacement321='Also upgrade a previously used browser with its complete work and fresh HTTP cache still present. Compare the actual loaded application and stylesheet response bodies with the intended source after the new worker takes control. A new Cache Storage name can still be filled with old HTTP-cached files. Fetch current precache entries during installation, for example with `new Request(url, {cache: "reload"})` in the existing list. Close the whole browser and server, reopen offline before the first navigation, and continue the complete pending work. Retain the original loaded files, the precise repair and the resulting native export.'
assert text321.count(needle321)==1
frontend321.write_text(text321.replace(needle321,replacement321))
shutil.copytree(package321,docs321/'after',ignore=shutil.ignore_patterns('__pycache__'))
changed321=[];patch321=[]
for relative321 in paths321:
 old321=(docs321/'before'/relative321).read_text();new321=(docs321/'after'/relative321).read_text()
 changed321.append({'path':relative321,'beforeBytes':len(old321.encode()),'afterBytes':len(new321.encode())})
 patch321.extend(difflib.unified_diff(old321.splitlines(True),new321.splitlines(True),fromfile='a/'+relative321,tofile='b/'+relative321))
 shutil.copy2(package321/relative321,root321/'.artifacts/integration-318-exact-source/skills/productive-ui'/relative321)
(docs321/'skill-changes.patch').write_text(''.join(patch321))
(docs321/'changed-files.json').write_text(json.dumps(changed321,indent=2)+'\n')
inventory321={variant:[str(p.relative_to(docs321/variant)) for p in sorted((docs321/variant).rglob('*')) if p.is_file()] for variant in ['before','after']}
assert inventory321['before']==inventory321['after']
(evidence321/'package-files.json').write_text(json.dumps(inventory321,indent=2)+'\n')
(docs321/'README.md').write_text("""# Productive UI 321 — observed input, width and installed-source behavior

The complete before and after packages retain all 59 installable files. Only two existing engineering references change; the main Skill and executable helpers are unchanged. [Exact patch](skill-changes.patch), [file sizes](changed-files.json), [before](before/SKILL.md) and [after](after/SKILL.md).

| Observed behavior | Instruction carried into the package | Direct evidence |
| --- | --- | --- |
| A 320 px window had 305 px of usable document width; a fitting button still painted text outside it | Compare scroll width with client width, record inner width separately, inspect painted labels | [Settled reflow measurements](../../../../evidence/v08/interface-refinement-319/reflow-settled-319.json) |
| A native capture caught the existing entrance animation before the dialog finished painting | Preserve the first frame and qualify the finished state after the existing finite animation | [Original capture observations](../../../../evidence/v08/interface-refinement-319/reflow-final-319.json), [settled observations](../../../../evidence/v08/interface-refinement-319/reflow-settled-319.json) |
| Whole-text insertion introduced extra paragraph breaks while other editor paths behaved differently | Compare complete prose through each changed native entry path, Undo/Redo and saved native export | [Original input failure](../../../../evidence/v08/interface-refinement-319/stillwork-plain-input-first-failure.json), [actual corrected input paths](../../../../evidence/v08/interface-refinement-319/stillwork-native-plain-input-corrected.json) |
| The new worker populated its new cache with old script and style responses | Compare actual loaded response bodies with intended files; repeat the whole-browser offline continuation | [First upgrade](../../../../evidence/v08/interface-refinement-319/cache-first-upgrade.json), [corrected upgrade](../../../../evidence/v08/interface-refinement-319/cache-repaired-upgrade.json), [final cold launch](../../../../evidence/v08/interface-refinement-319/whole-cold-final.json) |

These are observed product corrections and portable instructions. The original independent review scores remain sealed. A new Skill-use review starts with the complete after package and an ordinary new product request, then records its own first impression, actual work and verdict.
""")
print(json.dumps({'packageFiles':len(inventory321['after']),'changed':changed321,'docs':str(docs321),'evidence':str(evidence321)}))
