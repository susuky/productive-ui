from pathlib import Path
from datetime import datetime,timezone
import json,sys,traceback
from playwright.sync_api import sync_playwright,expect
repo=Path('/home/nvidia/ping/productive-ui')
private=repo/'.artifacts/kanso-matched-29'
out=repo/'evidence/v08/kanso-matched-29'
out.mkdir(parents=True,exist_ok=True)
helpers=json.loads((private/'measurement-functions.json').read_text())
sizes=[(1440,900),(1024,768),(390,844),(320,568),(390,420)]
versions=[('before',18320),('after',18322)]
note='e1ef21d2-0762-41c3-afc6-595e355eef08'
canvas='5b327660-0336-4e34-b980-a9d6baf774a2'
rows=[]
def save(path,value):
 path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def metrics(page,kind):
 return page.evaluate("""kind=>{
 const title=document.querySelector('[aria-label="筆記標題"]');
 const canvas=document.querySelector('.excalidraw');
 const home=document.querySelector('.knowledge-desk');
 const box=e=>e?{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,scrollWidth:e.scrollWidth,scrollHeight:e.scrollHeight}:null;
 const scope=kind==='home'?home:kind==='canvas'?canvas:document.querySelector('.document-surface');
 return {title:title?.value??null,titleBox:box(title),scopeBox:box(scope),pageWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,bodyText:kind==='home'?home?.innerText:kind==='title'?document.querySelector('.bn-editor')?.innerText:null};
}""",kind)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,channel='chrome')
 try:
  for kind in ['home','title','canvas']:
   for width,height in sizes:
    for scale in [1,2]:
     for version,port in versions:
      label=version+'-'+kind+'-'+str(width)+'x'+str(height)+'-'+('normal' if scale==1 else 'text2x')
      context=browser.new_context(viewport={'width':width,'height':height},locale='zh-TW',timezone_id='Asia/Taipei')
      page=context.new_page()
      try:
       suffix='' if kind=='home' else '?note='+(note if kind=='title' else canvas)
       response=page.goto('http://127.0.0.1:'+str(port)+'/'+suffix,wait_until='networkidle',timeout=45000)
       assert response.status==200
       if kind=='home':
        expect(page.locator('.knowledge-desk')).to_be_visible()
        expect(page.locator('.desk-records li').first).to_be_visible()
       elif kind=='title':
        expect(page.get_by_label('筆記標題',exact=True)).to_be_visible()
        expect(page.locator('.bn-editor')).to_be_visible()
       else:
        expect(page.locator('.excalidraw canvas').first).to_be_visible()
       page.evaluate('async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)}')
       observation=None
       if scale==2:
        observation=page.evaluate(helpers['enlarge'],2)
        save(out/(label+'-initial-fonts.json'),observation)
        if observation.get('addedCount') or observation.get('disconnectedCount') or not observation.get('settled'):
         observation=page.evaluate(helpers['enlarge'],2)
         save(out/(label+'-recaptured-fonts.json'),observation)
       before=metrics(page,kind)
       image=label+'.png';page.screenshot(path=str(out/image))
       row={'version':version,'state':kind,'viewport':{'width':width,'height':height},'textScale':scale,'image':image,'metrics':before}
       if observation:
        row['fontObservation']={k:observation.get(k) for k in ['label','settled','originalSettled','originalCount','connectedCount','addedCount','disconnectedCount','fontMismatchCount','numericLineHeightMismatchCount','appearanceMismatchCount','elementCount']}
       rows.append(row);save(out/'matrix.json',rows)
       if kind=='title':
        page.get_by_label('筆記標題',exact=True).focus()
        page.evaluate('async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)}')
        if scale==2:
         post=page.evaluate(helpers['observe'],'title-focused');save(out/(label+'-focused-post-fonts.json'),post)
         if post.get('addedCount') or post.get('disconnectedCount') or not post.get('settled'):
          post=page.evaluate(helpers['enlarge'],2);save(out/(label+'-focused-recaptured-fonts.json'),post)
        focused=metrics(page,kind);fimage=label+'-focused.png';page.screenshot(path=str(out/fimage))
        rows.append({'version':version,'state':'title-focused','viewport':{'width':width,'height':height},'textScale':scale,'image':fimage,'metrics':focused})
        save(out/'matrix.json',rows)
       print(json.dumps({'completed':label,'rows':len(rows)},ensure_ascii=False),flush=True)
      except Exception:
       failure={'case':label,'traceback':traceback.format_exc()}
       save(out/(label+'-failure.json'),failure)
       page.screenshot(path=str(out/(label+'-failure.png')))
       raise
      finally:context.close()
 finally:browser.close()
pairs=[]
for state in ['home','title','title-focused','canvas']:
 for width,height in sizes:
  for scale in [1,2]:
   matching=[r for r in rows if r['state']==state and r['viewport']=={'width':width,'height':height} and r['textScale']==scale]
   assert len(matching)==2
   before=next(r for r in matching if r['version']=='before');after=next(r for r in matching if r['version']=='after')
   if state.startswith('title'):assert before['metrics']['title']==after['metrics']['title']
   pairs.append({'state':state,'viewport':before['viewport'],'textScale':scale,'before':before['image'],'after':after['image'],'completeTitleEqual':before['metrics']['title']==after['metrics']['title'],'beforeMetrics':before['metrics'],'afterMetrics':after['metrics']})
save(out/'paired-views.json',{'createdAtUTC':datetime.now(timezone.utc).isoformat(),'beforeBuild':'/tmp/kanso-v08/dist-iteration23-merged-release','afterBuild':str(repo/'.artifacts/daily-cold-24-followup/kanso/merged-iteration24-build'),'source':'Two independent copies of the same stopped synthetic fixture-candidate directory. Fresh browser context for every case. Same note/canvas IDs, viewport, locale, timezone and measurement helper.','pairs':pairs})
print(json.dumps({'pairs':len(pairs),'captures':len(rows),'browser':'Chrome'},ensure_ascii=False),flush=True)
