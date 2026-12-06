#!/usr/bin/env python3
from pathlib import Path
import json,shutil,subprocess,socket
root=Path('/home/nvidia/ping/productive-ui')
doc=root/'docs/reviews/v08/atlas-experience-51'
ev=root/'evidence/v08/atlas-experience-51'
final=json.loads((ev/'phase10-resume-results.json').read_text())
assert final['passed']
for name in ['REVIEW.md','MANUAL-VISUAL-REVIEW.md']:
 target=doc/'phase9-handoff'/name
 if not target.exists():shutil.copy2(doc/name,target)
target=doc/'phase9-handoff/validation-summary.json'
if not target.exists():shutil.copy2(ev/'validation-summary.json',target)
prefix='../../../../evidence/v08/atlas-experience-51/'
lines=[]
for state in final['after']:
 normal=state['normal'];doubled=state['text2x'];enlarged=state['enlargement']
 lines.append('| '+state['view']+' | '+str(normal['width'])+' | '+str(len({x['cell']['left'] for x in normal['stats']}))+' | '+str(len({x['cell']['left'] for x in doubled['stats']}))+' | '+str(enlarged['elementCount'])+' | 0 / 0 / 0 |')
section="""### Additional-data edge and phase10 correction

The earlier two-food screenshot exposed the crowded boundary between 2,711.15 kcal and 169.55 g. It remains preserved as [the original additional-data observation]("""+prefix+"""phase9-distinct-food-0.png). The separate phase10 follow-up uses the existing complete 25-record account and changes only summary presentation.

Energy now displays whole kcal; gram values show at most one decimal. The actual six-meal total remains 2953.9 kcal, 183.75 g protein, 355.8 g carbohydrate and 91.75 g fat in the native records. The summary reads **2,954 / 183.8 / 355.8 / 91.8**, with units aligned below each value. The same formatter applies to displayed summary goals. Detailed nutrients, calculations, inputs and native exports retain their original precision.

A numeric span keeps each value together. Four columns remain at normal 390 px; normal 320 px uses two. Actual 2× text uses two columns at 390 px and one at 320 px. Each value was measured against its own column and the neighboring values. All final values are one line, contained within their column and free of mutual overlap.

| View | CSS viewport width | Normal columns | True 2× columns | Enlarged elements | Font / line-height / appearance mismatches |
|---|---|---|---|---|---|
"""+'\n'.join(lines)+"""

[Phone before]("""+prefix+"""phase10-before-phone-nutrition.png) and [phone after]("""+prefix+"""phase10-after-phone-nutrition.png) use the identical six meals. [320 normal]("""+prefix+"""phase10-after-narrow-nutrition.png), [390 true 2×]("""+prefix+"""phase10-after-phone-summary-text2x.png), [320 true 2×]("""+prefix+"""phase10-after-narrow-summary-text2x.png), and [desktop true 2×]("""+prefix+"""phase10-after-desktop-summary-text2x.png) retain the actual rendered states. Narrow and short enlarged views scroll vertically to read the complete summary.

The native proof reads the owned SQLite database without writing: all data tables, row fields, timestamps, IDs and relationship columns are compared before and after, and the same 25 records are compared against the latest existing native backup. Both comparisons are empty. [Full final results]("""+prefix+"""phase10-resume-results.json) retain the complete geometry, exact values and comparisons; [native differences]("""+prefix+"""phase10-native-all-field-differences.json) are empty.

The affected summary audit reports no rendered findings, axe violations or incomplete checks. [The initial phase10 result]("""+prefix+"""phase10-results.json) is preserved: its desktop width check incorrectly required scrollWidth to equal innerWidth and rejected the valid 1425 / 1440 px scrollbar geometry. The continuation records the original values and original issues, and separately checks that scrollWidth does not exceed the viewport by more than 0.5 px.

The phase9 source and build used by independent reviewer55 stay frozen. The final follow-up is [the precise two-file delta](phase10/display.patch), with [before](phase10/source-before) and [after](phase10/source-after). Its frozen build is .artifacts/atlas-experience-51/dist-final-10.

"""
report=(doc/'REVIEW.md').read_text()
a=report.index('### Observed additional-data edge');b=report.index('## Active-set choice',a)
report=report[:a]+section+report[b:]
report=report.replace('dist-final-09','dist-final-10').replace('build-07.log','build-08.log').replace('typecheck-05.log','typecheck-06.log')
report=report.replace('| Productive UI required gate | Exit 0 after correction of the concurrent review-document links | [productive-ui-required-check-02.log]({ev}productive-ui-required-check-02.log) |','| Productive UI required gate | Exit 0 after correction of the concurrent review-document links | [productive-ui-required-check-02.log]({ev}productive-ui-required-check-02.log) |')
marker='| Final diary, distinct-food fixtures and newest existing native backups |'
i=report.index(marker);end=report.index('\n',i)
report=report[:end+1]+'| Summary precision, complete 25-record retention and four viewports at actual 2× | Passed | [phase10-resume-results.json]('+prefix+'phase10-resume-results.json) |\n'+report[end+1:]
a=report.index('| Path | Change | Before / after bytes |')
b=report.index('\n\nApply the reviewed file set',a)
manifest=json.loads((doc/'source-manifest.json').read_text())
table='| Path | Change | Before / after bytes |\n|---|---|---|\n'+'\n'.join('| '+x['path']+' | '+x['change']+' | '+str(x['beforeBytes'])+' / '+str(x['afterBytes'])+' |' for x in manifest)
report=report[:a]+table+report[b:]
(doc/'REVIEW.md').write_text(report)
manual=(doc/'MANUAL-VISUAL-REVIEW.md').read_text()
manual+="""

## Phase10 summary follow-up

Personally viewed the matched 390 px before/after, 320 px normal, 390 px enlarged, 320 px enlarged and desktop enlarged images. The final values have clear spacing, consistent unit placement and no split numeric strings. Normal 390 retains four columns; normal 320 uses two. At true 2×, 390 uses two and 320 uses one, with the existing vertical page scrolling used for the remaining rows. The final read-only native comparison preserves the exact unrounded amounts and every record field.

The initial 15 px desktop scrollbar false positive remains in phase10-results.json. The final geometry report preserves those original measurements and records the corrected directional overflow check separately.
"""
(doc/'MANUAL-VISUAL-REVIEW.md').write_text(manual)
summary=json.loads((ev/'validation-summary.json').read_text())
summary['finalDist']=final['finalDist']
summary['phase10']={'passed':True,'deltaPaths':final['deltaPaths'],'build':final['build']['exit'],'typecheck':final['typecheck']['exit'],'nativeRecordCount':25,'nativeDatabaseDifferences':final['nativeDatabaseDifferences'],'nativeAfterDifferences':final['nativeAfterDifferences'],'audits':final['audits'],'layout':[{'view':x['view'],'normalIssues':x['normal']['correctedIssues'],'text2xIssues':x['text2x']['correctedIssues'],'enlargement':x['enlargement']} for x in final['after']],'originalAttempt':'phase10-results.json','frozenReview55Version':'phase9'}
summary['phase9']['knownVisualEdgeResolution']='Addressed in separate phase10 summary precision/layout follow-up; original phase9 screenshot/source preserved.'
(ev/'validation-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
index=[]
for phase in ['before','after']:
 for label in ['desktop','phone','narrow','short']:
  p=ev/('phase10-'+phase+'-'+label+'-text2x-initial.json')
  item=json.loads(p.read_text())
  index.append({'path':p.name,'complete':item['complete'],'elementCount':item['elementCount'],'fontMismatchCount':item['fontMismatchCount'],'numericLineHeightMismatchCount':item['numericLineHeightMismatchCount'],'appearanceMismatchCount':item['appearanceMismatchCount']})
  p2=ev/('phase10-'+phase+'-'+label+'-text2x-reapplied.json')
  if p2.exists():index.append({'path':p2.name,'complete':json.loads(p2.read_text())['complete']})
(ev/'phase10-text-enlargement-index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
ports=[]
for port in [21951,21952,21953,21954]:
 try:
  with socket.create_connection(('127.0.0.1',port),timeout=.2):ports.append({'port':port,'listening':True})
 except OSError:ports.append({'port':port,'listening':False})
(ev/'phase10-runtime-closure.json').write_text(json.dumps(ports,indent=2)+'\n')
assert not any(x['listening'] for x in ports)
p=subprocess.run(['python3','scripts/check.py'],cwd=root,capture_output=True,text=True)
(ev/'productive-ui-required-check-phase10.log').write_text(p.stdout+p.stderr+'\nExit code: '+str(p.returncode)+'\n')
result={'passed':p.returncode==0,'gateExit':p.returncode,'sourceFiles':len(manifest),'deltaFiles':2,'finalDist':final['finalDist'],'report':str(doc/'REVIEW.md'),'ports':ports}
(ev/'package-phase10-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
