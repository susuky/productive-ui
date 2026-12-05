from pathlib import Path
from datetime import datetime,timezone
import json,shutil,re
repo=Path('/home/nvidia/ping/productive-ui');raw=repo/'evidence/v08/release-integration-24'
p=repo/'docs/cases/product-data.js'
cases=json.loads(p.read_text().split('export const cases = ',1)[1].rstrip().rstrip(';'))
source=repo/'docs/reviews/v08/daily-cold-23-followup'
assets=repo/'docs/assets/daily-24-23';assets.mkdir(exist_ok=True);pairs=[]
for app,prev,current in [('atlas',23,24),('kanso',22,23)]:
 c=next(x for x in cases if x['id']==app);added=[];conditions=[]
 if app=='atlas':
  for size in ['1440x900','390x844']:
   conditions.append(('long-home',size,False,f'before-atlas-long-home-{size}.png',f'after-atlas-long-home-{size}.png','Long workout title','Matched original 109-character session title. This compares the initial iteration 24 title repair before the final dated-recovery refinement.','Initial title repair'))
  for size in ['1440x900','390x844']:
   conditions.append(('short-home-final',size,False,f'after-atlas-ordinary-title-{size}.png',f'final-atlas-home-short-{size}.png','Daily overview','Same short-title draft. This compares the earlier iteration 24 composition with its final dated-recovery and daily-card refinement.','Final frozen candidate'))
 else:
  for size in ['1440x900','1024x768','390x844','320x568','390x420']:
   for enlarged in [False,True]:
    suffix='-font2' if enlarged else ''
    conditions.append(('long-title',size,enlarged,f'before-kanso-title-{size}{suffix}.png',f'after-kanso-title-{size}{suffix}.png','Long document title','Same original 110-character title, document and viewport. Complete native title reading, editing, saved content and later navigation refinements appear in the linked report.','Initial title repair'))
  conditions.append(('ordinary-title','1440x900',False,'before-kanso-ordinary-title-1440x900.png','after-kanso-ordinary-title-1440x900.png','Everyday writing','Same ordinary title and authored document. This compares the initial iteration 23 title composition; later navigation changes have separate frozen captures.','Initial title repair'))
 for part,size,enlarged,before,after,label,note,phase in conditions:
  w,h=map(int,size.split('x'));dests=[]
  for side,name in [('before',before),('after',after)]:
   src=source/name;assert src.is_file(),src
   dst=assets/f'{app}-{part}-{side}-{size}{"-font2" if enlarged else ""}.png';assert not dst.exists(),dst
   shutil.copy2(src,dst);dests.append('../assets/daily-24-23/'+dst.name)
  view={'id':f'{part}-{current}-{size}{"-font2" if enlarged else ""}','label':f'{label} · {w} × {h}'+(' · 2× text' if enlarged else '')+f' · {current}','width':w,'height':h,'description':label+'. Complete original content retained.','before':dests[0],'after':dests[1],'beforeRevision':f'Iteration {current} · before final daily refinement' if part=='short-home-final' else f'Iteration {prev} · frozen build','afterRevision':f'Iteration {current} · {phase}','note':note+(' Every HTMLElement font and numeric line height, including html, was doubled.' if enlarged else ' Normal text.')}
  added.append(view);pairs.append({'product':app,'view':view['id'],'sourceBefore':str((source/before).relative_to(repo)),'sourceAfter':str((source/after).relative_to(repo))})
 c['views']=added+c['views']
 if app=='atlas':
  c['defaultViews']={'desktop':'short-home-final-24-1440x900','phone':'short-home-final-24-390x844'}
  changes=['The original 109-character workout-title card shrinks from 611 to 406 px in the matched desktop comparison.','A short-title daily draft receives a more compact final composition, with the last actual recovery reading and its date kept together.','Recording the only current set leaves Add set available; login readiness, offline copy and exercise naming stay consistent.']
  checks=['Twenty normal and individually doubled-text home checks retain short and long original titles.','Eight dated/current/absent recovery states use actual records and a controlled client date.','Production build and typecheck pass; frontend deployment preserves the running API process and existing user data.']
  desc='Iteration 24 improves continued set entry, long-title hierarchy and dated recovery context.'
 else:
  c['defaultViews']={'desktop':'ordinary-title-23-1440x900','phone':'long-title-23-320x568'}
  changes=['At 320 px the original 110-character title shrinks from 350 to 59 px; at doubled text it shrinks from 1,400 to 119 px.','Complete title reading uses the native field; whole-document Select All and continued title visibility keep writing coherent.','Recent work, clearer excerpts and larger tree rows make returning to the working note more direct.']
  checks=['Twenty native title-reading traces preserve the full original title and document content.','Actual native files and fresh imports preserve note text, canvas objects, geometry, IDs and bindings.','Mobile two-contact canvas operations retain native interaction; merged production build passes and frontend deployment keeps the existing container and data mounts.']
  desc='Iteration 23 gives long titles bounded space and makes continued writing easier to find.'
 c['report']='../reviews/v08/daily-cold-23-followup/handoff.md'
 c['afterCommit']=f'v0.8 iterations 1–{current}; frozen candidate and merged production frontend'
 c['iteration']=desc
 c['review']=f'Independent daily review 23 scored the previous iteration {prev} '+('92' if app=='atlas' else '91')+'/100 and adopted it for daily use. That original verdict is retained. A fresh reviewer is operating the exact merged and deployed frontend for this iteration.'
 c['changes']=changes+c['changes'];c['checks']=checks+c['checks']
 c['evidence']=[{'label':'Current implementation, original input and native readback','href':'../reviews/v08/daily-cold-23-followup/handoff.md'},{'label':'Current merged production build','href':f'products/{app}/v08/iteration-{current}/merged-build.json'},{'label':'Current frontend deployment receipt','href':f'products/{app}/v08/iteration-{current}/deployment.json'},{'label':'Independent prior-build review 23','href':'../reviews/v08/daily-cold-23/report.md'}]+c['evidence']
 merged=json.loads((raw/'merged-builds.json').read_text())
 receipt={'builtAt':merged['builtAt'],'product':app,'iteration':current,**merged[app],'ownedSourceReceipt':'https://github.com/susuky/productive-ui/blob/main/evidence/v08/release-integration-24/owned-source-applied.json','actualApplicationGitStageOrCommit':False}
 (repo/f'docs/cases/products/{app}/v08/iteration-{current}/merged-build.json').write_text(json.dumps(receipt,indent=2)+'\n')
p.write_text('export const cases = '+json.dumps(cases,ensure_ascii=False,indent=2)+';\n')
count=sum(len(c['views']) for c in cases)
for name,zh in [('README.md',False),('README.zh-TW.md',True)]:
 p=repo/name;lines=p.read_text().splitlines()
 for i,line in enumerate(lines):
  if line.startswith('| Training Atlas |'):
   lines[i]='| Training Atlas | '+('第 24 輪已部署：長標題卡片 611→406 px；最後一筆恢復讀值標示日期，記錄一組後仍可直接加組。 | [日常流程、前後對照與保存結果](docs/cases/products/atlas/v08/iteration-24/changes.md) |' if zh else 'Iteration 24 is deployed: the matched long-title card shrinks from 611 to 406 px, the last recovery reading has a date, and Add set remains available after recording. | [Daily workflow, matched changes and saved results](docs/cases/products/atlas/v08/iteration-24/changes.md) |')
  if line.startswith('| Kanso |'):
   lines[i]='| Kanso | '+('第 23 輪已部署：320 px 長標題由 350→59 px，文字放大時 1,400→119 px；完整標題、文件選取與原生白板資料保留。 | [寫作、導覽與原生檔案實測](docs/cases/products/kanso/v08/iteration-23/README.md) |' if zh else 'Iteration 23 is deployed: the 320 px long-title area shrinks from 350 to 59 px, or 1,400 to 119 px with doubled text. Full native title reading, document selection and canvas data remain intact. | [Writing, navigation and native-file operations](docs/cases/products/kanso/v08/iteration-23/README.md) |')
 text='\n'.join(lines)+'\n'
 text=re.sub(r'Six-product catalogue: \d+ matched views',f'Six-product catalogue: {count} matched views',text)
 text=re.sub(r'六個產品、\d+ 組前後對比',f'六個產品、{count} 組前後對比',text);p.write_text(text)
p=repo/'scripts/render-case-index.mjs';text=p.read_text();old=' let document=await page.content();';assert old in text
text=text.replace(old," await page.locator('#full-size-link').evaluate(el=>el.setAttribute('href',document.querySelector('#after-image').getAttribute('src')));\n"+old,1);p.write_text(text)
(raw/'public-register-update.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'ordinaryReview':'ordinary-cold-24','dailyReview':'daily-cold-23','nativeReview':'native-cold-21','deployed':{'atlas':24,'kanso':23},'newMatchedViews':pairs,'totalMatchedViews':count,'originalScoresRetained':True},ensure_ascii=False,indent=2)+'\n')
print('CASES24_UPDATED',len(pairs),'new matched views',count,'total')
