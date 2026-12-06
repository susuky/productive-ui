#!/usr/bin/env python3
"""Finalize the already validated phase11 handoff; no build, browser, data write or shared gate."""
from pathlib import Path
import json,shutil,socket
root=Path('/home/nvidia/ping/productive-ui')
doc=root/'docs/reviews/v08/atlas-experience-51'
ev=root/'evidence/v08/atlas-experience-51'
out=root/'.artifacts/atlas-experience-51'
v2=json.loads((ev/'phase10-v2-results.json').read_text())
final=json.loads((ev/'phase11-results.json').read_text())
assert v2['passed'] and final['passed']
assert final['nativeDatabaseDifferences']==[] and final['nativeAfterDifferences']==[]
manifest=json.loads((doc/'source-manifest.json').read_text())
assert len(manifest)==13
assert 'apps/web/src/components/WorkoutRecovery.tsx' in [x['path'] for x in manifest]
for name in ['REVIEW.md','MANUAL-VISUAL-REVIEW.md']:
 target=out/'phase9-report-snapshot'/name;target.parent.mkdir(parents=True,exist_ok=True)
 if not target.exists():shutil.copy2(doc/name,target)
target=out/'phase9-report-snapshot/validation-summary.json'
if not target.exists():shutil.copy2(ev/'validation-summary.json',target)
p='../../../../evidence/v08/atlas-experience-51/'
short_b=next(x for x in final['before']['nutrition'] if x['view']=='short')['normal']
short_a=next(x for x in final['after']['nutrition'] if x['view']=='short')['normal']
train_b=next(x for x in final['before']['training'] if x['view']=='narrow')['text2x']
train_a=next(x for x in final['after']['training'] if x['view']=='narrow')['text2x']
table_rows=[
 ['First complete meal, 390×480',short_b['firstMeal']['rect']['top'],short_b['firstMeal']['rect']['bottom'],short_a['firstMeal']['rect']['top'],short_a['firstMeal']['rect']['bottom'],short_a['bottom']],
 ['First set, 320×780 at body text 2×',train_b['firstSet']['rect']['top'],train_b['firstSet']['rect']['bottom'],train_a['firstSet']['rect']['top'],train_a['firstSet']['rect']['bottom'],train_a['bottom']],
]
section="""### Summary precision and root-independent wrapping

The original phase9 screenshot crowded 2,711.15 kcal against 169.55 g. [That failed visual observation]("""+p+"""phase9-distinct-food-0.png) and the immutable phase9 build used by reviewer55 remain preserved.

The phase10 follow-up uses the same existing 25-record account. Energy displays whole kcal; gram values show at most one decimal. The current six-meal summary reads **2,954 kcal / 183.8 g protein / 355.8 g carbohydrate / 91.8 g fat**. The native records, complete ingredient calculations and detailed amounts retain their original precision. Summary goals use the same display formatter.

The first phase10 layout depended on the root font. A second actual pass kept HTML unchanged while doubling every body descendant's computed font and numeric line height; this reproduced numeric overlap at 390 px. The final v2 uses wrapping flex items whose minimum width follows each unbroken number. Normal 390 keeps four equal columns; normal 320 uses two. With body-only 2× text, both 390 and 320 use two columns. Each enlarged number remains one line inside its own area.

[Root-unchanged before]("""+p+"""phase10-v2-before-phone-root-unchanged-text2x.png), [390 after]("""+p+"""phase10-v2-after-phone-root-unchanged-text2x.png) and [320 after]("""+p+"""phase10-v2-after-narrow-root-unchanged-text2x.png) show the actual difference. [The full v2 result]("""+p+"""phase10-v2-results.json) includes every per-element measurement, original first observations, numeric geometry, audit and exact native comparison. Four viewports with HTML-inclusive 2× text also passed. The DOM-only progress sizing probe was removed after measurement and created no nutrition target or other record.

### Phase11: first content above the phone navigation

Fresh independent [review55](../daily-cold-55/atlas-ui-verdict-sealed.md) reviewed the frozen phase9 candidate and remains **88/100**. It identified the empty first meal viewport at 390×480 and the long training header at 320×780 with enlarged text. Phase11 responds to those observed views without assigning a new score.

On the nutrition page, the mobile tabs and direct Add action share one toolbar. Mobile labels are Record, Foods, Recipes and Targets, with full accessible names. The existing H1 and meal H2 remain semantic headings and are visually hidden on mobile. The camera action, sync indicator and date controls remain available. Copy Yesterday joins the existing day-options menu. No extra instruction row was added.

On the training page, a long collapsed title uses one mobile line and still expands to its complete text. Recovery and Notes fit in the existing command bar. The complete recovery status stays in the accessible name and expanded panel. The exercise header gives its set count and equipment a full-width line, retaining the existing image, analysis action, reorder control and menu. Numeric inputs retain their original computed font size, line height and dimensions.

| Actual matched state | Before top | Before bottom | After top | After bottom | Bottom-navigation top |
|---|---:|---:|---:|---:|---:|
"""+'\n'.join('| '+' | '.join(str(x) for x in row)+' |' for row in table_rows)+"""

All coordinates are CSS px at scrollY=0. The first meal moved upward by **132 px** and is fully above navigation. Add remains at y=68–112 and passes its center hit test. The complete first training set moved upward by **152.640625 px**; its 80 kg, 5 repetitions and RPE 7.5 fields are enabled, fully visible and pass their individual center hit tests. Those fields retain **32 px font / 51.2 px line height / 65.203125 px input height** in both enlarged views.

| Matched before | Final after |
|---|---|
| ![Nutrition before, 390×480]("""+p+"""phase11-before-nutrition-short.png) | ![Nutrition after, 390×480]("""+p+"""phase11-after-nutrition-short.png) |
| ![Training before, 320×780 body text 2×]("""+p+"""phase11-before-training-narrow-body-text2x.png) | ![Training after, 320×780 body text 2×]("""+p+"""phase11-after-training-narrow-body-text2x.png) |

The phase11 replay used the existing 25 records throughout. It opened Add, camera, every nutrition tab, date options, the complete training title, recovery and daily notes through their real controls. The complete daily note exactly matched its native string. Title expansion retained the whole title and changed its measured height from 58.234375 to 465.875 CSS px. No meal, workout, food, backup or replacement fixture was created.

The final [phase11 result]("""+p+"""phase11-results.json) has no geometry issues or page errors. Nutrition at 1440×1000, 390×844, 320×780 and 390×480 passed the directional horizontal-overflow check. The body-only 2× pass retains unchanged HTML metrics and complete per-element font/line/appearance measurements. Final training and short-nutrition rendered audits, axe violations and incomplete lists are all empty. Before/after raw database rows and all 25 records match the existing native export with **zero differences**.

The final five-file delta is [from-phase9.patch](phase11/from-phase9.patch), with exact [phase9 preimages](phase11/phase9-before), [final source](phase11/source-after), and [delta manifest](phase11/delta-manifest.json). WorkoutRecovery.tsx was unchanged in phase9, so its preimage comes from the original complete actual-source snapshot. Root owns integration and deployment.

"""
report=(doc/'REVIEW.md').read_text()
a=report.index('### Observed additional-data edge');b=report.index('## Active-set choice',a)
report=report[:a]+section+report[b:]
report=report.replace('**12 files**','**13 files**').replace('dist-final-09','dist-final-11')
report=report.replace('build-07.log','build-10.log').replace('typecheck-05.log','typecheck-07.log')
report=report.replace('Exit 0, including final semantic-title build','Exit 0 for the final phase11 candidate')
report=report.replace('Exit 0 after the functional and layout refinement','Exit 0 for the final phase11 TSX/CSS changes')
marker='| Final diary, distinct-food fixtures and newest existing native backups |';i=report.index(marker);end=report.index('\n',i)
report=report[:end+1]+'| Intrinsic summary sizing, both text-enlargement modes and unchanged 25 native records | Passed | [phase10-v2-results.json]('+p+'phase10-v2-results.json) |\n| First complete meal and first complete enlarged set above navigation | Passed; actual matched views, original type dimensions, unchanged 25 records | [phase11-results.json]('+p+'phase11-results.json) |\n'+report[end+1:]
report=report.replace('| Productive UI required gate | Exit 0 after correction of the concurrent review-document links |','| Productive UI required gate | Earlier gate exit 0; root runs the final shared gate after integration |')
report=report.replace('## Preserved failures and corrections\n','## Preserved failures and corrections\n\n- The initial phase10 width assertion incorrectly required scrollWidth to equal innerWidth. The 1425 / 1440 px desktop scrollbar values and original failure remain; the continuation checks only whether content exceeds the viewport.\n- The phase10 v1 layout overlapped at 390 px when every body element was enlarged and HTML stayed unchanged. Its actual failed screenshot remains. The intrinsic v2 layout passed that exact pass and the existing HTML-inclusive pass.\n')
a=report.index('| Path | Change | Before / after bytes |');b=report.index('\n\nApply the reviewed file set',a)
report=report[:a]+'| Path | Change | Before / after bytes |\n|---|---|---|\n'+'\n'.join('| '+x['path']+' | '+x['change']+' | '+str(x['beforeBytes'])+' / '+str(x['afterBytes'])+' |' for x in manifest)+report[b:]
report=report.replace('Apply the reviewed file set to the actual Atlas frontend, then build and deploy through the root integration workflow.','Root already integrated phase9. Apply only the five-file phase9-to-final11 delta through the root integration workflow, preserving concurrent actual changes. The total original-to-final package contains 13 paths, including WorkoutRecovery.tsx.')
(doc/'REPORT.md').write_text(report)
(doc/'REVIEW.md').write_text('# Training Atlas: experience 51\n\nThe complete final report is [REPORT.md](REPORT.md). It includes the original nine refinements, phase9 diary work, phase10/v2 summary correction, phase11 first-viewport results, all preserved failures, the exact 13-file source package and the five-file delta from phase9.\n\nThe original daily-cold-45 and independent daily-cold-55 reviews both remain sealed at 88/100. Root owns actual integration, the final shared required gate and deployment.\n')
manual=(doc/'MANUAL-VISUAL-REVIEW.md').read_text()
manual+="""

## Final summary and first-viewport review

Personally inspected the v2 root-unchanged 2× summary before/after, then the actual phase11 390×480 nutrition before/after and 320×780 enlarged training before/after. The nutrition toolbar replaces the repeated title and separate tab row; the complete first meal now ends at y=368.1875 above navigation at y=414.8125. The lime Add action and existing camera control remain visible in that same first frame.

In the enlarged training view, the title collapses to one line while the explicit disclosure remains. Recovery and Notes share the command bar. The first set's weight, repetitions and RPE fields all end above navigation and retain their original 32 px font and 65.203125 px height. The dark green input surfaces and lime state cues remain coherent.

Also inspected final 320 normal nutrition, 390 body-only 2× nutrition, 390×480 normal training and desktop training. At normal 320 the Add control is a 44 px lime plus with the full accessible name; all four tabs fit alongside the camera and Add controls. Enlarged nutrition uses two numeric columns and ordinary vertical scrolling. Desktop training retains the full session title, equipment context, note text and explicit numeric fields.

Final training and short-nutrition axe reports have no violations or incomplete checks. Earlier contrast incomplete nodes and all failed geometry/heading observations remain preserved. Review45 and independent review55 remain 88/100; these observations do not assign a new score.
"""
(doc/'MANUAL-VISUAL-REVIEW.md').write_text(manual)
delta=[]
for rel in final['deltaPaths']:
 before=(doc/'phase11/phase9-before'/rel).read_bytes();after=(doc/'phase11/source-after'/rel).read_bytes()
 assert after==(out/'source'/rel).read_bytes()
 delta.append({'path':rel,'beforeBytes':len(before),'afterBytes':len(after),'before':'phase11/phase9-before/'+rel,'after':'phase11/source-after/'+rel})
(doc/'phase11/delta-manifest.json').write_text(json.dumps(delta,ensure_ascii=False,indent=2)+'\n')
summary=json.loads((ev/'validation-summary.json').read_text())
summary['finalDist']=final['finalDist'];summary['sourceFileCount']=13
summary['finalReport']=str(doc/'REPORT.md')
summary['frozenReview55Version']='phase9, sealed 88/100'
summary['phase10v2']={'passed':True,'nativeRecordCount':25,'nativeDatabaseDifferences':v2['nativeDatabaseDifferences'],'nativeAfterDifferences':v2['nativeAfterDifferences'],'audits':v2['audits'],'rootUnchangedAfter':v2['rootUnchangedAfter'],'rawResult':'phase10-v2-results.json'}
summary['phase11']={'passed':True,'deltaPaths':final['deltaPaths'],'build':final['build']['exit'],'typecheck':final['typecheck']['exit'],'nativeRecordCount':25,'nativeDatabaseDifferences':final['nativeDatabaseDifferences'],'nativeAfterDifferences':final['nativeAfterDifferences'],'geometryIssues':final['geometryIssues'],'audits':final['audits'],'firstViewportMetrics':table_rows,'rawResult':'phase11-results.json'}
summary['finalSharedGate']='Owned by root; intentionally not repeated by this packaging script.'
(ev/'validation-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
compact={'passed':True,'stage':'packaged','finalDist':final['finalDist'],'sourceFileCount':13,'delta':delta,'shortNutritionBefore':short_b,'shortNutritionAfter':short_a,'narrowTrainingBefore':train_b,'narrowTrainingAfter':train_a,'build':final['build']['exit'],'typecheck':final['typecheck']['exit'],'nativeRecordCount':25,'nativeDatabaseDifferences':[],'nativeAfterDifferences':[],'audits':final['audits'],'report':str(doc/'REPORT.md')}
index=[]
for glob in ['phase10-v2-*-initial.json','phase11-*-initial.json','phase11-*-reapplied.json']:
 for path in sorted(ev.glob(glob)):
  data=json.loads(path.read_text())
  index.append({'path':path.name,**{k:data.get(k) for k in ['complete','includesHTML','elementCount','fontMismatchCount','numericLineHeightMismatchCount','appearanceMismatchCount']}})
(ev/'final-enlargement-observation-index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
ports=[]
for port in [21951,21952,21953,21954]:
 try:
  with socket.create_connection(('127.0.0.1',port),timeout=.2):ports.append({'port':port,'listening':True})
 except OSError:ports.append({'port':port,'listening':False})
compact['runtimePorts']=ports
assert not any(x['listening'] for x in ports),ports
(ev/'phase11-runtime-closure.json').write_text(json.dumps(ports,indent=2)+'\n')
(ev/'phase11-final-summary.json').write_text(json.dumps(compact,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'sourceFileCount':13,'deltaFileCount':5,'finalDist':final['finalDist'],'report':str(doc/'REPORT.md'),'runtimePorts':ports,'requiredGate':'root final shared gate; not repeated'},ensure_ascii=False),flush=True)
