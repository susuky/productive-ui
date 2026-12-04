from pathlib import Path
import copy,json,traceback,datetime
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'docs/studies/repair-cafe/ninth/evidence'
fixture=json.loads((OUT.parent/'entered-work.json').read_text())['origins'][0]['localStorage'][0]
expected=json.loads(fixture['value']);base='http://127.0.0.1:5840'
result={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'observations':[],'errors':[]}
def state(page):return json.loads(page.evaluate("localStorage.getItem('mend-saturday-plan-v1')"))
def measure(page):return page.evaluate("""()=>{const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON();const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;const range=document.createRange();range.selectNodeContents(document.querySelector('.event-heading h1'));let date=range.getBoundingClientRect().toJSON(),save=rect('#save-status');return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,header:rect('.masthead'),date,save,headerCollision:overlap(date,save),first:rect('.session'),title:rect('.session h3'),edit:rect('.session .edit')}}""")
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,channel='chrome')
 try:
  for version,phase in [('eighth','before'),('ninth','after')]:
   folder=OUT/phase;folder.mkdir(exist_ok=True)
   for w,h in [(1440,1000),(390,640),(320,568),(390,400)]:
    context=browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',storage_state={'cookies':[],'origins':[{'origin':base,'localStorage':[fixture]}]})
    page=context.new_page();page.set_default_timeout(7000);page.on('pageerror',lambda e:result['errors'].append(str(e)))
    row={'phase':phase,'viewport':[w,h]}
    try:
     page.goto(base+'/studies/repair-cafe/'+version+'/');assert state(page)==expected
     row['entry']=measure(page);page.screenshot(path=str(folder/f'entry-{w}x{h}.png'))
     if w==1440:
      page.evaluate("document.documentElement.style.zoom='2'");page.locator('.export summary').click()
      row['cssMagnification2']=measure(page);page.screenshot(path=str(folder/'css-magnification-1440.png'))
      if phase=='after':assert not row['cssMagnification2']['headerCollision']
      page.evaluate("document.documentElement.style.zoom=''");page.locator('.export summary').click()
     page.locator('[data-edit=s1]').click()
     row['editor']=page.evaluate("""()=>{const b=document.querySelector('.form-body').getBoundingClientRect();return {body:b.toJSON(),head:document.querySelector('#editor .dialog-head').getBoundingClientRect().toJSON(),visiblePeople:[...document.querySelectorAll('.vol-option')].filter(e=>{const r=e.getBoundingClientRect();return r.top>=b.top&&r.bottom<=b.bottom}).length}}""")
     if w==390 and h==400:
      page.screenshot(path=str(folder/'short-normal-editor.png'))
      assert row['editor']['visiblePeople']==4
     page.locator('#cancel-edit').click()
     if w==320:
      long=copy.deepcopy(expected);long['sessions'][0]['title']='Repairing the much-loved neighbourhood radio with its carefully preserved wooden case and dial glass'
      page.evaluate('(x)=>localStorage.setItem(x.key,JSON.stringify(x.value))',{'key':fixture['name'],'value':long});page.reload();page.locator('[data-edit=s1]').click()
      row['longEditor']=page.evaluate("""()=>({head:document.querySelector('#editor .dialog-head').getBoundingClientRect().toJSON(),body:document.querySelector('.form-body').getBoundingClientRect().toJSON(),titleInBody:document.querySelector('#title').closest('label').parentElement.className,title:document.querySelector('#title').value})""")
      page.screenshot(path=str(folder/'long-title-320.png'))
      if phase=='after':
       assert row['longEditor']['titleInBody']=='form-body'
       page.locator('#title').focus();page.keyboard.press('Control+End');page.keyboard.press('Backspace');page.keyboard.type('!')
       page.locator('#session-form [type=submit]').click();after=state(page)
       assert after['sessions'][0]['title']==long['sessions'][0]['title'][:-1]+'!'
       assert after['sessions'][1:]==long['sessions'][1:]
       page.reload();assert state(page)==after;page.locator('#undo').click();assert state(page)==long
       row['longTitleKeyboardSaveReloadUndo']=True
      else:page.locator('#cancel-edit').click()
      page.evaluate('(x)=>localStorage.setItem(x.key,JSON.stringify(x.value))',{'key':fixture['name'],'value':expected});page.reload()
     if phase=='after' and w in [390,320] and h>400:
      original=measure(page)
      style=page.add_style_tag(content='@media(max-width:720px){.session-info{display:contents}.session h3{grid-column:2;grid-row:1;padding-right:54px;align-self:center}.session .meta{grid-column:2;grid-row:2}.session .edit{grid-column:2;grid-row:1;justify-self:end;width:48px;padding:6px;align-self:start}.session .assignment{grid-row:3;grid-column:2}.session .notes-peek{grid-row:4}}')
      row['phoneTitleActionAlternative']={'original':original,'candidate':measure(page)}
      page.screenshot(path=str(folder/f'title-action-alternative-{w}.png'));style.evaluate('(e)=>e.remove()')
     row['passed']=True
    except Exception as error:
     row['passed']=False;row['failure']=str(error);row['traceback']=traceback.format_exc();page.screenshot(path=str(folder/f'failure-{w}x{h}.png'))
    finally:
     context.close();result['observations'].append(row);(OUT/'refinement-results.json').write_text(json.dumps(result,indent=2)+'\n');print(phase,w,h,row['passed'],row.get('failure',''),flush=True)
 finally:browser.close();result['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat();(OUT/'refinement-results.json').write_text(json.dumps(result,indent=2)+'\n')
assert not result['errors'],result['errors']
assert all(r['passed'] for r in result['observations']),[(r['phase'],r['viewport'],r.get('traceback')) for r in result['observations'] if not r['passed']]
