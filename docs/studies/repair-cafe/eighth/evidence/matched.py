from pathlib import Path
import json,datetime,traceback
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'docs/studies/repair-cafe/eighth/evidence'
fixture=json.loads((OUT.parent/'entered-work.json').read_text())['origins'][0]['localStorage'][0]
expected=json.loads(fixture['value'])
base='http://127.0.0.1:5840'
results={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'observations':[],'errors':[]}
def geometry(page):
 return page.evaluate("""()=>({pageWidth:document.documentElement.scrollWidth,viewport:innerWidth,firstSession:document.querySelector('.session').getBoundingClientRect().top,completeSessions:[...document.querySelectorAll('.session')].filter(e=>{const r=e.getBoundingClientRect();return r.top>=document.querySelector('.masthead').getBoundingClientRect().bottom&&r.bottom<=innerHeight}).length,conflictText:getComputedStyle(document.querySelector('.overlap-line')).fontSize})""")
def stored(page):return json.loads(page.evaluate("localStorage.getItem('mend-saturday-plan-v1')"))
def save_result(): (OUT/'matched-results.json').write_text(json.dumps(results,indent=2)+'\n')
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome',headless=True)
 try:
  for version,phase in [('seventh','before'),('eighth','after')]:
   for w,h in [(1440,900),(390,640),(320,568),(390,400)]:
    ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,reduced_motion='reduce',storage_state={'cookies':[],'origins':[{'origin':base,'localStorage':[fixture]}]})
    page=ctx.new_page();page.set_default_timeout(6000);page.on('pageerror',lambda e:results['errors'].append(str(e)))
    record={'phase':phase,'viewport':[w,h]};folder=OUT/phase;folder.mkdir(exist_ok=True)
    try:
     page.goto(base+'/studies/repair-cafe/'+version+'/');assert stored(page)==expected
     record['entry']=geometry(page);record['entry']['header']=page.evaluate("""()=>({brandVisible:getComputedStyle(document.querySelector('.brand-name')).display!=='none',brand:document.querySelector('.brand').getBoundingClientRect().toJSON(),status:document.querySelector('#save-status').getBoundingClientRect().toJSON(),shortStatus:document.querySelector('#save-status').dataset.short,timeType:getComputedStyle(document.querySelector('.time .end')).fontSize,stationType:getComputedStyle(document.querySelector('.session .meta')).fontSize})""");page.screenshot(path=str(folder/f'entry-{w}x{h}.png'))
     page.locator('[data-edit="s1"]').click();actions=1
     record['editor']=page.evaluate("""()=>{const body=document.querySelector('.form-body').getBoundingClientRect(),head=document.querySelector('.dialog-head').getBoundingClientRect();return {head:head.toJSON(),body:body.toJSON(),people:[...document.querySelectorAll('.vol-option')].map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,visible:r.top>=body.top&&r.bottom<=body.bottom}})}}""")
     page.screenshot(path=str(folder/f'assignment-{w}x{h}.png'))
     if page.locator('#other-times').count(): page.locator('#other-times summary').click();actions+=1
     slot=page.locator('#use-slot');record['proposed']={'start':slot.get_attribute('data-start'),'end':slot.get_attribute('data-end')}
     slot.click();actions+=1;page.locator('#session-form [type=submit]').click();actions+=1
     assert not page.locator('#editor').evaluate('(e)=>e.open')
     state=stored(page);actual=next(x for x in state['sessions'] if x['id']=='s1')
     assert actual['start']==record['proposed']['start'] and actual['end']==record['proposed']['end']
     page.reload();assert stored(page)==state;page.locator('#undo').click();assert stored(page)==expected
     record['reschedule_actions']=actions;record['reschedule_reload_undo']=True
     page.locator('[data-edit="s1"]').click();page.locator('#start').fill('11:00');page.locator('#end').fill('10:00');page.locator('#session-form [type=submit]').click()
     record['invalid']=page.evaluate("""()=>({context:document.querySelector('#editor-kicker').getBoundingClientRect().toJSON(),dialog:document.querySelector('#editor').getBoundingClientRect().toJSON(),focused:document.activeElement.id,message:document.querySelector('#time-message').textContent,availability:document.querySelector('#availability').textContent})""")
     assert 'after the start' in record['invalid']['message'];assert stored(page)==expected
     page.screenshot(path=str(folder/f'invalid-{w}x{h}.png'));page.locator('#cancel-edit').click()
     toggle=page.locator('[data-notes="s4"]')
     if toggle.is_visible():toggle.click()
     note=page.locator('[data-note-edit="s4"]');record['note_target']=note.bounding_box();note.focus();page.keyboard.press('Enter')
     original=page.locator('#note-text').input_value();assert original==expected['sessions'][3]['notes']
     page.locator('#note-text').fill(original+' Bring two long clamps.');page.locator('#note-form [type=submit]').click();updated=stored(page);page.reload();assert stored(page)==updated;page.locator('#undo').click();assert stored(page)==expected
     record['note_keyboard_reload_undo']=True
     if w==320:
      page.goto(base+'/studies/repair-cafe/'+version+'/')
      page.evaluate("""()=>{const entries=[...document.querySelectorAll('*')].map(e=>{const s=getComputedStyle(e);return {e,size:parseFloat(s.fontSize),line:parseFloat(s.lineHeight)}});for(const {e,size,line}of entries){if(Number.isFinite(size))e.style.fontSize=size*2+'px';if(Number.isFinite(line))e.style.lineHeight=line*2+'px'}}""")
      record['enlarged']=geometry(page)
      record['enlarged']['time_title_collision']=page.locator('.session').evaluate_all("""els=>els.some(e=>e.querySelector('.time').getBoundingClientRect().right>e.querySelector('.session-info').getBoundingClientRect().left)""")
      page.screenshot(path=str(folder/'enlarged-320.png'))
     record['passed']=True
    except Exception as e:
     record['passed']=False;record['failure']=str(e);record['traceback']=traceback.format_exc();page.screenshot(path=str(folder/f'failure-{w}x{h}.png'))
    finally:ctx.close();results['observations'].append(record);save_result();print(phase,w,h,record['passed'],record.get('failure',''),flush=True)
 finally:browser.close();results['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat();save_result()
assert not results['errors'],results['errors']
assert all(x['passed'] for x in results['observations']),[(x['phase'],x['viewport'],x.get('failure')) for x in results['observations'] if not x['passed']]
