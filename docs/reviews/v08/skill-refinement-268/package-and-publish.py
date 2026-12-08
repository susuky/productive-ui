from pathlib import Path
import json,shutil,difflib,zipfile,re,html
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/skill-refinement-268';E=repo/'evidence/v08/skill-refinement-268';W=repo/'.artifacts/skill-refinement-268'
pkg=W/'candidate/skills/productive-ui'
def replace_one(path,old,new):
    s=path.read_text();assert s.count(old)==1,(path.name,old[:100],s.count(old));path.write_text(s.replace(old,new,1))
p=pkg/'SKILL.md'
replace_one(p,"For an ordinary app built around records, bookings, courses or documents, use the [working-record recipe](references/art-direction.md#carry-the-grammar-into-working-records), then render the entry, a populated working surface and an open edit with the same content.","For an ordinary app built around records, bookings, courses or documents, start with the [working-record recipe](references/art-direction.md#carry-the-grammar-into-working-records): one complete record, its most frequent correction, and the return to that record. Compose this working slice first, then extend its identity into intake and overview.")
replace_one(p,"Include the first useful working state and its open edit in each comparison; a representative record is enough.","Include a populated record and its frequent correction in each comparison. Make this working relationship convincing before expanding the complete intake form.")
replace_one(p,"Before the initial handoff, operate its main decision with complete realistic records, including blocked, future and completed work where those states exist. Identify the most consequential choice or repeated action the person still has to reconstruct; choose and finish the strongest observed improvement under the same brief.","Start that pass from active and completed native records. Correct the value the person changes most often, leave and reopen the work, then continue from the same record and context. Inspect the completed state beside the actual saved outcome. Finish the most consequential repeated action or information the person still has to reconstruct under the same brief.")
p=pkg/'references/art-direction.md'
anchor="### Worked transformation: a registration desk"
addition="""### Start with the recurring correction

Choose the value the person changes during ordinary use: a pickup time, party size, due date, assignment or quantity. Render one complete record with that value, its state and the action together. Open the actual correction before building the full intake form. The selected object should remain identifiable; the field should appear immediately, with the existing Save, draft and error behavior.

A small correction can use a focused part of the existing form. Keep its save owner, original values and pending work. A record with other unfinished changes should reveal that existing edit instead of silently committing hidden changes. The full intake remains available for creation and broader revisions.

Operate the same slice after completion and after leaving the app. Show the actual recorded outcome in completed work, with the planned value identified where it remains useful. Reopen the selected object, date, query and reading position; keyboard activation should move focus into the newly opened record. These are useful states to compose before adding more overview panels.

The [working studio study](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/) shows this working slice in a complete app: the existing twelve-field intake remains, while a routine time correction exposes one field; its original records and unfinished work survive a cold return and native transfer. Inspect the live action and its source when this relationship fits the task.

"""
replace_one(p,anchor,addition+anchor)
p=pkg/'references/reference-examples.md'
replace_one(p,"The examples below come from the [Oil UI gallery]","The external examples below come from the [Oil UI gallery]")
anchor="| Brand or product introduction |"
row="| Bookings, case records and repeated corrections | [Working studio](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/) · [live app](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/final-source/) · [complete native input](https://raw.githubusercontent.com/susuky/productive-ui/main/evidence/v08/skill-refinement-268/input-native-work.json) | Import the native input through the existing data menu. Open a record, change its displayed pickup time, keep and resume the unfinished correction, then leave and reopen the app. Inspect completed work beside its planned time. | Start the design from the recurring decision. Put its correction beside the current value; retain the full form for intake. Carry the selected object, visual grammar, focus and working place through the operation. |\n"
replace_one(p,anchor,row+anchor)
package_names=['SKILL.md','references/art-direction.md','references/reference-examples.md']
patch=[]
for name in package_names:
    a=W/'before/skills/productive-ui'/name;b=pkg/name
    assert a.read_bytes()==(repo/'skills/productive-ui'/name).read_bytes(),name
    patch.extend(difflib.unified_diff(a.read_text().splitlines(True),b.read_text().splitlines(True),fromfile='a/skills/productive-ui/'+name,tofile='b/skills/productive-ui/'+name))
(D/'package.patch').write_text(''.join(patch))
shutil.copytree(pkg,D/'installed-skill/productive-ui',ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
shutil.copytree(W/'candidate/app',D/'final-source')
source_patch=[]
for p in sorted((W/'before/app').iterdir()):
    b=W/'candidate/app'/p.name
    source_patch.extend(difflib.unified_diff(p.read_text().splitlines(True),b.read_text().splitlines(True),fromfile='a/'+p.name,tofile='b/'+p.name))
(D/'example.patch').write_text(''.join(source_patch))
with zipfile.ZipFile(D/'working-studio-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for p in sorted((D/'final-source').iterdir()):z.write(p,p.name)
results=json.loads((E/'native-1/results.json').read_text());assert results['complete']
scenes=[('entry-1440','Desktop list'),('list-390','Phone list'),('list-320','Narrow list'),('record-1440','Desktop working record'),('record-390','Phone working record'),('record-320','Narrow working record'),('pickup-editor-390','Routine pickup correction'),('completed-matcha-320','Completed visit'),('cold-return','Return to the same work')]
style=re.search(r'<style>(.*?)</style>',(repo/'docs/reviews/v08/skill-refinement-259/index.html').read_text(),re.S).group(1)
images=D/'images';images.mkdir()
sections=[];source_map=[]
for suffix,title in scenes:
    figures=[];view_width=None
    for side,label in [('before','Before'),('candidate','After')]:
        name=side+'-'+suffix
        obs=next(x for x in results['screens'] if x['name']==name)
        width,height=obs['width'],obs['height'];view_width=width
        shutil.copy2(E/'native-1'/(name+'.png'),images/(name+'.png'))
        figures.append('<figure><figcaption>'+label+' · '+str(width)+' × '+str(height)+'</figcaption><a href="images/'+name+'.png"><img src="images/'+name+'.png" width="'+str(width)+'" height="'+str(height)+'" alt="'+html.escape(title+' — '+label.lower())+'" loading="lazy"></a></figure>')
        source_map.append({'name':name,'nativeSource':str((E/'native-1'/(name+'.png')).relative_to(repo)),'publicCopy':'images/'+name+'.png','width':width,'height':height})
    sections.append('<section id="'+suffix+'"><h2>'+title+'</h2><div class="pair '+('phone' if view_width<600 else '')+'">'+''.join(figures)+'</div></section>')
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The working record — Productive UI native comparisons</title><meta name="description" content="Nine original before-and-after views of a working pet studio. A frequent correction uses one field, completed visits show actual pickup, and a cold return restores the same record."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/"><link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main><header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header><h1>Start where the work repeats</h1><p class="lead">Nine native comparisons. Three complete appointments, one unfinished intake and both original photographs.</p><nav aria-label="Comparison views"><a href="#list-320">Phone list</a><a href="#record-1440">Working record</a><a href="#pickup-editor-390">Correction</a><a href="#cold-return">Return</a><a href="final-source/">Open the studio</a></nav>'''+''.join(sections)+'''<section><h2>A correction in its own context</h2><table><thead><tr><th>Native390px task</th><th>Before</th><th>After</th></tr></thead><tbody><tr><td>Form fields for a pickup correction</td><td>12</td><td>1</td></tr><tr><td>Pickup field top</td><td>872.30px</td><td>405.92px</td></tr><tr><td>Record after full close/reopen</td><td>Daily list</td><td>Same selected record</td></tr><tr><td>Retained search / reading position</td><td>Empty /0px</td><td>Same query /520px</td></tr></tbody></table><p>The twelve fields remain in the full intake. The focused correction uses its existing draft and save behavior. An unfinished correction survives closing and resuming; its saved result preserves the other original draft.</p><p>Completed visits show actual pickup from their existing history, while the planned time remains identified. New completions record both values. Native fresh restoration retains all records, histories and original image bytes. Four unchanged-width200%text cases complete the correction and Save.</p><div class="actions"><a href="HANDOFF.md">Implementation and full native results</a><a href="example.patch">App source patch</a><a href="package.patch">Skill workflow patch</a><a href="working-studio-source.zip">Runnable source</a></div></section></main></body></html>'''
(D/'index.html').write_text(page)
(D/'source-map.json').write_text(json.dumps({'pairs':9,'images':source_map,'source':'final-source','nativeInput':str((E/'input-native-work.json').relative_to(repo)),'results':str((E/'native-1/results.json').relative_to(repo))},ensure_ascii=False,indent=2)+'\n')
(D/'review-setup.md').write_text('''# Independent working-product setup

Serve only the four frozen files in final-source using an owned local static server and a private browser profile. Open the app and import evidence/v08/skill-refinement-268/input-native-work.json through its visible data menu. The format is the app's complete native export; it contains three fictional appointments, full original notes, one unfinished intake and original photographs.

Ordinary task: operate a small pet grooming studio. Find a pet, correct a booking, record a completed visit and actual pickup, revisit its history, continue an unfinished intake, and carry the full work into a new browser profile. Use desktop and phone views, keyboard/touch and enlarged text. Continue working after a complete close/reopen and offline reload. Download and open the original photographs.

Set your own rubric before operating. Read only this setup, the frozen app and its native input before sealing product observations. There is no need to read implementation notes, previous reviews, numerical results or source patches to operate it. Later, the frozen installed-skill/productive-ui package is available for a separate Skill assessment.
''')
handoff='''# Working-record refinement268

## Result

The working studio carries its main decision through list, selected record, a focused correction, completed work and return. A native390px pickup change opens one existing field at405.92px; the original full intake contains12 controls and places that field at872.30px. Its full form remains available.

The existing native form still owns drafts, validation and storage. A correction can be left unfinished and resumed. Other pending fields remain visible in the full editor. The selected day, record, search and scroll now survive a whole Chrome/server close and base-URL reopen. Keyboard opening moves focus into the record.

Completed work shows the actual pickup in the main record and list, with the plan identified separately. Existing completed events supply their original actual times; future completion also saves actualPickup. The mobile view switch shares the existing header, retaining the working date and search.

## Why the Skill changes

The earlier package already contained correct general advice. Independent261 and266 exposed an execution-order gap: a large intake could become the default repeated interaction, while actual completion and return remained late checks.

Three existing prose files now put the populated record, its frequent correction and return before expansion of intake/overview. Art direction explains one existing-form ownership pattern. The reference index links this operated source and full native input alongside external task-matched visual references. No additional framework, integrity mechanism or generic test layer is introduced.

## Native work

The exact helper native-check.mjs operated independent before/candidate copies through visible controls and actual file inputs. It exited0 with25 recorded states,9 native exports,2 original-image downloads and4 unchanged-viewport200%correction/save cases.

- Both unchanged exports match all original business data:3 complete appointments,1 unfinished intake, complete histories/notes and original images.
- The same pickup correction preserves every unrelated field, prior history, other records and original draft.
- Leaving the focused edit adds one pending draft; resuming and saving it clears only that pending change.
- Before: a full Chrome/server close resets selection/search and520px reading position to the daily list at0px. After: the same selected record, query, date and520px position return. Owned old Chrome PIDs were absent; server PIDs changed.
- Candidate offline reload, correction, reload, native export, a fresh profile import and its next edit all complete.
- Both downloaded original JPEGs match the original bytes and open at1200×1924 and1200×1600.
- Four200%text cases, at390px and320px with root enlarged or fixed, have no font mismatch or horizontal overflow and save the actual correction.
- A new completed visit retains planned16:40 and actual16:43 separately, exposes16:43 in the current record and native export, and keeps the original unfinished intake.

The full cold results, exact fields, screenshots, native exports and original images are in evidence/v08/skill-refinement-268/native-1/results.json and its sibling files. First implementation candidates and the failed first text-replacement attempt remain under evidence. That first attempt stopped before changing candidate files; its specific selector was corrected.

## Source and review

Nine original pairs are in the comparison gallery. The four-file app is in final-source and working-studio-source.zip. Source edits are in example.patch; the three-file Skill edit is package.patch; the complete frozen package is installed-skill/productive-ui.

Reviewer261's85.7 and reviewer266's95 concern the original261 app, under their different frozen rubrics. This refinement has no independent score yet. Its neutral review-setup.md carries only the ordinary task, runnable source and complete native input.

All work is inside Productive UI's independent directories. Formal Training Atlas/Kanso source, data, configuration, builds and services remain untouched.
'''
(D/'HANDOFF.md').write_text(handoff)
for name in package_names:shutil.copy2(pkg/name,repo/'skills/productive-ui'/name)
(E/'integration.json').write_text(json.dumps({'packageFiles':package_names,'preimagesMatched':True,'nativeComplete':True,'nativeStates':25,'matchedPairs':9,'originals':2,'exports':9,'enlargementCases':4,'formalApps':'read-only; no writes'},indent=2)+'\n')
print(json.dumps({'skillFilesChanged':3,'appFiles':4,'nativePairs':9,'frozenPackageFiles':len([p for p in (D/'installed-skill/productive-ui').rglob('*') if p.is_file()])}))
