from pathlib import Path
from datetime import datetime, timezone
import json, shutil, re
repo=Path('/home/nvidia/ping/productive-ui')
raw=repo/'evidence/v08/release-integration-22'
source=['docs/reviews/v08/README.md','docs/evidence/index.html','docs/cases/product-data.js']
for rel in source:
    target=raw/'aggregate-source-before'/rel
    assert not target.exists()
    target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(repo/rel,target)
ordinary=json.loads((repo/'docs/reviews/v08/ordinary-cold-22/score-ledger.json').read_text())
daily=json.loads((repo/'docs/reviews/v08/daily-cold-22/score-ledger.json').read_text())
rows=[]
for key,label in [('A','Coffee notes refinement 11'),('P','Pottery refinement 6'),('G','Equipment lending refinement 5'),('H','Homepage / Stillwork 23')]:
    score=ordinary['scores'][key]
    rows.append([label,str(score['total'])+'/100',score['daily_adoption'],score['world_class'],'ordinary-cold-22/first-verdict.md'])
rows.extend([
 ['Training Atlas 22',str(daily['products']['atlas']['total'])+'/100','Yes; short-screen program editing needs repair','No','daily-cold-22/verdict.md'],
 ['Kanso 21',str(daily['products']['kanso']['total'])+'/100','Yes for writing; first-stroke canvas repair required','No','daily-cold-22/verdict.md'],
 ['Squoosh 13','100/100','Yes','Yes','mature-photo-cold-20/first-verdict.md'],
 ['Architecture diagram refinement 4','100/100','Yes','Yes','mature-photo-cold-20/first-verdict.md'],
 ['Photography refinement 1','100/100','Yes','Yes','mature-photo-cold-20/first-verdict.md']
])
table='| Product and version operated | Score | Adoption | World-class in the operated task |\n|---|---:|---|---|\n'
table+=''.join('| ['+name+']('+report+') | '+score+' | '+adopt+' | '+wc+' |\n' for name,score,adopt,wc,report in rows)
section="""## Latest frozen observations: ordinary and daily 22; mature/photo 20

"""+table+"""
The ordinary reviewer froze its first verdict at 2026-12-05T13:30:13.526Z before reading product source or earlier reviews. Coffee and pottery met its declared world-class rule. Equipment retained the actual partial-return, Undo and portable records but lost points for its first-use composition and long-name return layout. The workspace lost an unsaved new document on reload and devoted three control bands to a short phone editor. Its 202 screenshots, original inputs, downloaded files and exact text-enlargement observations remain public.

The daily reviewer froze at 2026-12-05T13:58:47.816180Z without frontend source, earlier scores or repair narratives. Both products retained authored content through fresh contexts. Atlas's enlarged lesson editor had a 208 px sticky heading over a 64 px form viewport. Kanso's first rectangle on a new blank board stored a distorted shape after a paced real pointer sequence; the second stroke matched the requested geometry. Native Kanso JSON restored editable objects, IDs, geometry and bindings; the tested .excalidraw route created an attachment. These observed failures remain attached to their exact builds.

[Home 24](release-checks/home-24/README.md) now has recoverable unsaved notes and one phone writing-action row, with actual same-content comparisons and readback. Its independent review is pending. Ordinary and daily follow-up implementations are kept in separate candidate versions.

The [Figma and portable design-system study](../../studies/figma-handoff/README.md) and [original native build archives](https://github.com/susuky/productive-ui/releases/tag/native-first-20-evidence) provide additional concrete handoff evidence. The native ordinary-request product is still being built and verified. The [package assessment 20](mature-photo-cold-20/phase2-skill-replacement.md) retains its original five-of-nine workflow adoption result until a fresh package assessment is frozen.

Every earlier delivery, score, failed probe and correction remains below.
"""
readme=repo/'docs/reviews/v08/README.md'
body=readme.read_text().replace('## Latest frozen observations: ordinary and daily 21; mature/photo 20','## Historical frozen observations: ordinary and daily 21; mature/photo 20',1)
body=body.replace('# v0.8 review and iteration record\n','# v0.8 review and iteration record\n\n'+section+'\n',1)
readme.write_text(body)
htmlrows=''.join('<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+report+'">'+name+'</a></td><td>'+score+'</td><td>'+adopt+'</td><td>'+wc+'</td></tr>' for name,score,adopt,wc,report in rows)
sectionhtml='<section><h2>See what independent reviewers said.</h2><p>Fresh reviewers enter their own work before reading source or prior scores. These are frozen observations from ordinary and daily review 22, alongside mature/photo review 20. Each score belongs to the version actually operated.</p><table><thead><tr><th>Tested product</th><th>Score</th><th>Adoption</th><th>World-class in the operated task</th></tr></thead><tbody>'+htmlrows+'</tbody></table><p>The ordinary reviewer retained long content through actual downloads and fresh imports. Its coffee and pottery experiences met its declared world-class rule. Equipment first-use composition and return-dialog space remained deductions; the workspace lost an unsaved new note after reload.</p><p>The daily reviewer retained authored data in fresh contexts and exposed two additional failures: Atlas lesson inputs blocked by a sticky header on a short enlarged-text screen, and Kanso’s distorted first stroke on a new blank board. The original pointer events, screenshots and actual downloads are retained.</p><p><a href="../reviews/v08/release-checks/home-24/README.md">Home 24</a> adds recovered drafts and one phone writing-action row; its independent review is pending. The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/mature-photo-cold-20/phase2-skill-replacement.md">package assessment 20</a> retains its five-of-nine specialist-workflow adoption result. The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md">complete review register</a> preserves every prior version and correction.</p></section>'
p=repo/'docs/evidence/index.html';text=p.read_text()
text,count=re.subn(r'<section><h2>See what independent reviewers said\.</h2>.*?</section>',lambda _:sectionhtml,text,count=1,flags=re.S)
assert count==1
text=text.replace('Sixteen public routes were checked','Seventeen public routes were checked')
p.write_text(text)
p=repo/'docs/cases/product-data.js';text=p.read_text();start=text.index('[');data,end=json.JSONDecoder().raw_decode(text[start:])
for item in data:
    if item['id']=='atlas':
        item['review']='Independent daily review 22 scored this iteration 84/100. Daily logging adoption is conditional Yes; world-class No. The short-screen enlarged-text lesson editor is blocked by its sticky heading. Original actions and geometry are preserved in the verdict.'
    elif item['id']=='kanso':
        item['review']='Independent daily review 22 scored this iteration 86/100. Daily writing adoption is Yes; world-class No. The first stroke on a new blank canvas distorts, and the tested .excalidraw import route produces an attachment. Actual pointer events and native files are preserved.'
        item['checks']=[c.replace('Native creation, Undo, save/reload and the 110% camera verified.','Earlier recorded creation, Undo, save/reload and 110% camera replay remain attached to their original fixture; review 22 records the new-blank-board first-stroke defect.') for c in item['checks']]
    else:continue
    item['evidence'].insert(0,{'label':'Independent first-use review 22 and original actions','href':'../reviews/v08/daily-cold-22/verdict.md'})
p.write_text(text[:start]+json.dumps(data,ensure_ascii=False,indent=2)+text[start+end:])
(raw/'review-register-update.json').write_text(json.dumps({'updatedAt':datetime.now(timezone.utc).isoformat(),'ordinaryFreeze':ordinary['frozen_at'],'dailyFreeze':daily['sealedAt'],'rows':rows,'files':source,'originalVerdictsChanged':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'updatedFiles':source,'rows':len(rows),'historicalVerdictsPreserved':True}))
