from pathlib import Path
import json,shutil
from PIL import Image
R=Path('/home/nvidia/ping/productive-ui')
DATA=R/'docs/cases/product-data.js'
cases=json.loads(DATA.read_text().split('=',1)[1].strip().rstrip(';'))
assert sum(len(c['views']) for c in cases)==399
record={'beforeViews':399,'added':[]}
def pair(product,iteration,label,before,after,note):
 c=next(c for c in cases if c['id']==product)
 D=R/f'docs/cases/products/{product}/v08/iteration-{iteration}';D.mkdir(parents=True,exist_ok=True)
 number=len([v for v in record['added'] if v['product']==product])+1
 b=R/before;a=R/after;size=Image.open(a).size;assert Image.open(b).size==size
 prefix=f'{number:02d}';shutil.copy2(b,D/(prefix+'-before.png'));shutil.copy2(a,D/(prefix+'-after.png'))
 v={'id':f'{product}-evolution{iteration}-{prefix}','label':label,'width':size[0],'height':size[1],'description':label,'beforeRevision':'Deployed Atlas51 final11' if product=='atlas' else 'Deployed Kanso59','afterRevision':'Atlas67' if product=='atlas' else 'Kanso68 build05','note':note,'originalBefore':before,'originalAfter':after,'before':f'products/{product}/v08/iteration-{iteration}/{prefix}-before.png','after':f'products/{product}/v08/iteration-{iteration}/{prefix}-after.png'}
 record['added'].append({'product':product,**v});return v
ae='evidence/v08/atlas-evolution-67/'
av=[pair('atlas',67,'Daily navigation · 1440 × 960',ae+'baseline-01-nutrition-desktop.png',ae+'final-nutrition-desktop.png','The same complete meals remain in place; the daily rail reduces 12 equal destinations to four plus a native disclosure.')]
matched=json.loads((R/(ae+'matched-measurements.json')).read_text())
wanted=[('session-writing',[1440,960],'normal'),('session-writing',[390,480],'normal'),('session-writing',[390,480],'text2x'),('session-writing',[320,780],'text2x'),('meal-writing',[1440,960],'normal'),('meal-writing',[390,480],'text2x'),('meal-writing',[320,780],'text2x'),('meal',[390,480],'text2x')]
for family,viewport,scale in wanted:
 row=next(r for r in matched if r['family']==family and r['viewport']==viewport and r['scale']==scale)
 label={'session-writing':'Session note','meal-writing':'Meal note','meal':'Native meal date'}[family]+f' · {viewport[0]} × {viewport[1]}'+(' · root unchanged, text 2×' if scale=='text2x' else '')
 note={'session-writing':'The same full session note opens directly in a bounded writing area with the existing Save action visible.','meal-writing':'The same complete meal note is reached through Note, retaining the native textarea and Save. The baseline opens the full meal form.','meal':'The native date expands from 177px to 364px when descendant text doubles; ordinary text retains the compact date/slot row.'}[family]
 av.append(pair('atlas',67,label,str(Path(row['beforeFile']).with_suffix('.png').relative_to(R)),str(Path(row['afterFile']).with_suffix('.png').relative_to(R)),note))
a=next(c for c in cases if c['id']=='atlas');a['views']=av+a['views'];a['report']='products/atlas/v08/iteration-67/README.md'
a['task']='Record the day. Write a complete note. Finish the workout.'
a['changes']=['Keep four daily destinations visible and occasional routes in their existing rail.','Write full session and meal notes with Save in reach on a short phone.','Wrap the native meal date with enlarged text; show Save only for real pending changes.']
a['checks']=['Actual integrated source: 90 affected tests pass, TypeScript passes and the production build passes.','Both original presentation imports retain all 16 native records and 24 relationships; transfer changes only owner fields.','At 390 × 480 with 2× text, the session note gains 136.6px of visible writing height and Save moves into the viewport.']
a['iteration']='Focused daily navigation, usable long-note writing and truthful save state.'
a['method']='Same complete native original in isolated accounts; matched viewport and actual text enlargement. Native middle edits, Undo, full-browser offline restart and empty-account transfer retain complete records.'
a['review']='The earlier sealed daily61 score of 86/100 applies to Atlas51 final11. The current Atlas67 distribution is being operated independently in atlas-cold-73; no new score is assigned here.'
a['defaultViews']={'desktop':av[0]['id'],'phone':av[2]['id']}
a['evidence']=[{'label':'Atlas67 measured decisions, complete originals and replay','href':'../reviews/v08/atlas-evolution-67/candidate-report.md'},{'label':'Atlas67 actual frontend deployment','href':'products/atlas/v08/iteration-67/deployment.json'}]+a['evidence']
ke='evidence/v08/kanso-evolution-68/native-final-04/'
kv=[]
for scenario,label in [('desktop-normal','Writing · 1440 × 960'),('320-normal','Writing · 320 × 780'),('short-normal','Writing · 390 × 480'),('desktop-fixed2x','Writing · 1440 × 960 · root unchanged, text 2×'),('320-fixed2x','Writing · 320 × 780 · root unchanged, text 2×'),('short-fixed2x','Writing · 390 × 480 · root unchanged, text 2×')]:
 kv.append(pair('kanso',68,label,ke+'before-'+scenario+'.png',ke+'after-'+scenario+'.png','The same 1602-character native note, notebook and tags. Ordinary mobile prose remains 17px; doubled prose is 34px with the HTML root at 16px.'))
k=next(c for c in cases if c['id']=='kanso');k['views']=kv+k['views'];k['report']='products/kanso/v08/iteration-68/README.md'
k['task']='Open the right note. Start reading. Keep writing.'
k['changes']=['Bring the first paragraph earlier while retaining the notebook index.','Keep notebook context and full titles in their existing controls.','Edit tags as removable chips; Enter adds a tag and Done commits the draft.']
k['checks']=['Actual five-path frontend integration builds and is deployed in the existing container. Concurrent database toolbar updates remain included.','Complete native notes, versions, tags, links and other ZIP entries survive offline continuation and fresh transfer.','At 390 × 480 with 2× text, visible editor height grows from 174.2px to 282.2px (+62%) and prose starts 108px earlier.']
k['iteration']='Earlier prose, readable context and direct tag editing.'
k['method']='Both arms import the same native original into empty accounts. Complete record comparisons, native middle editing, text enlargement, whole-browser restart and fresh transfer are retained with the original failed attempts.'
k['review']='The earlier sealed daily61 score of 88/100 applies to Kanso59. The actual integrated68 distribution is being operated independently in kanso-cold-72; no new score is assigned here.'
k['defaultViews']={'desktop':kv[0]['id'],'phone':kv[2]['id']}
k['evidence']=[{'label':'Kanso68 measured decisions, complete originals and replay','href':'../reviews/v08/kanso-evolution-68/REPORT.md'},{'label':'Kanso68 actual frontend deployment','href':'products/kanso/v08/iteration-68/deployment.json'}]+k['evidence']
for product,it,scope,views in [('atlas',67,'atlas67',av),('kanso',68,'kanso68',kv)]:
 D=R/f'docs/cases/products/{product}/v08/iteration-{it}'
 for name in ['deployment.json','public-browser.json']:shutil.copy2(R/'evidence/v08/release-integration-70'/scope/name,D/name)
 c=next(c for c in cases if c['id']==product)
 body='# '+c['title']+' — evolution '+str(it)+'\n\n'+c['task']+'\n\n'
 body+='\n'.join('- '+x for x in c['changes'])+'\n\n## Measured result\n\n'+'\n'.join('- '+x for x in c['checks'])+'\n\n'
 body+='## Same-data comparisons\n\n| State | Before | After |\n| --- | --- | --- |\n'
 body+='\n'.join('| '+v['label']+' | [Before]('+Path(v['before']).name+') | [After]('+Path(v['after']).name+') |' for v in views)
 body+='\n\n'+c['method']+'\n\n'+c['review']+'\n\n[Actual deployment](deployment.json) · [Public browser observation](public-browser.json)\n\n'
 report='atlas-evolution-67/candidate-report.md' if product=='atlas' else 'kanso-evolution-68/REPORT.md'
 body+='[Complete decisions, source patch, native data and replay](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+report+').\n'
 if product=='kanso':body+='\nThe public URL presents its existing authentication gateway. The deployment receipt verifies the actual upstream app assets; independent review72 uses that exact integrated build in an isolated account. The note comparisons use build05; the actual build also retains the concurrent database toolbar changes outside these five edited paths.\n'
 (D/'README.md').write_text(body)
DATA.write_text('export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
record['afterViews']=sum(len(c['views']) for c in cases);assert record['afterViews']==414
(R/'evidence/v08/release-integration-70/case-publication.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print('PUBLISHED_CASE_DATA',record['afterViews'],len(record['added']))
