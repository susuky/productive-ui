from pathlib import Path
import json, threading, functools, traceback, time, datetime
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'evidence'
REPORT={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'checks':[],'page_errors':[],'audits':{},'measurements':{}}
def check(name,value,detail=None):
    REPORT['checks'].append({'name':name,'passed':bool(value),'detail':detail})
    assert value, name
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin='http://127.0.0.1:'+str(server.server_port)
state=json.loads((ROOT/'entered-work.json').read_text())
state['origins'][0]['origin']=origin
original=json.loads(state['origins'][0]['localStorage'][0]['value'])
audit=(ROOT/'.agents/skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')+'\nauditInterface'
measure=(ROOT/'.agents/skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export function measureWorkspace','function measureWorkspace')+'\nmeasureWorkspace'
def stored(page): return json.loads(page.evaluate("localStorage.getItem('mend-saturday-plan-v1')"))
def snap(page,name): page.screenshot(path=str(OUT/name))
def inspect(page,name,root='body'):
    REPORT['audits'][name]=page.evaluate(audit,{'root':root})
def reach(page,selector):
    return page.locator(selector).evaluate("""e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.top>=0&&r.bottom<=innerHeight&&h&&(e===h||e.contains(h))}""")
try:
  with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':660},storage_state=state,device_scale_factor=1,has_touch=True)
    page=ctx.new_page();page.on('pageerror',lambda error:REPORT['page_errors'].append(str(error)))
    page.goto(origin);page.wait_for_selector('.session')
    check('All entered sessions and existing undo history survive initial load',stored(page)==original)
    check('All six sessions appear',page.locator('.session').count()==6)
    snap(page,'after-phone.png');inspect(page,'phone-default')
    REPORT['measurements']['phone-default']=page.evaluate(measure,{'workspace':'.workspace','records':'.session','text':'.session h3'})
    page.locator('[data-id=s1] [data-overlap-person=p1]').click()
    check('Both full titles and both times are visible together',all(x in page.locator('#overlap-editor').inner_text() for x in ['Toasters & kettles','Clothes worth keeping','09:30–10:45','10:00–11:30','45 min overlap']))
    check('Default keeps the sole volunteer on Toasters',page.locator('[name=keep-session]:checked').input_value()=='s1')
    check('Preview identifies remaining sewing volunteer',page.locator('.overlap-choice[data-session=s2] .crew-after').inner_text()=='Marta Silva')
    snap(page,'after-overlap.png');inspect(page,'phone-overlap','#overlap-editor')
    REPORT['measurements']['phone-overlap']=page.evaluate(measure,{'workspace':'#overlap-editor','records':'.overlap-choice','text':'.choice-title'})
    page.get_by_role('button',name='Save assignment',exact=True).click()
    expected=json.loads(json.dumps(original));expected['sessions'][1]['volunteers']=['p3'];expected['history'].append(original['sessions'])
    check('Only the selected duplicate assignment changes; notes and other records remain exact',stored(page)==expected)
    check('Saved confirmation appears with an immediate Undo',page.locator('#overlap-message').inner_text()=='Saved on this device' and page.locator('#overlap-cancel').inner_text()=='Undo')
    snap(page,'after-saved.png')
    page.get_by_role('button',name='Done',exact=True).click();page.reload()
    check('Resolution survives immediate reload',stored(page)==expected and page.locator('#conflict-count').inner_text()=='1')
    page.get_by_role('button',name='Undo last change',exact=True).click()
    check('Global Undo restores the exact entered plan and previous history',stored(page)==original)
    # Short phone: failed write remains in place and retries through the same button.
    page.set_viewport_size({'width':360,'height':560})
    page.locator('[data-id=s4] [data-overlap-person=p4]').click();snap(page,'after-short-overlap.png')
    inspect(page,'short-overlap','#overlap-editor')
    check('Save and Cancel remain reachable on a 360 × 560 phone',reach(page,'#overlap-apply') and reach(page,'#overlap-cancel'))
    page.evaluate("() => { window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Fixture full','QuotaExceededError')}; }")
    page.get_by_role('button',name='Save assignment',exact=True).click()
    check('Failed actual localStorage write keeps the entered plan unchanged',stored(page)==original)
    check('Failure keeps choice and visible retry',page.locator('[name=keep-session]:checked').input_value()=='s4' and 'Try Save assignment again' in page.locator('#overlap-message').inner_text())
    check('Retry and Close remain reachable with failure feedback',reach(page,'#overlap-apply') and reach(page,'#close-overlap'))
    snap(page,'after-save-failure.png');inspect(page,'short-write-failure','#overlap-editor')
    page.evaluate("() => { Storage.prototype.setItem=window.originalSetItem; }")
    page.get_by_role('button',name='Save assignment',exact=True).click()
    check('Retry saves the same chosen resolution',stored(page)['sessions'][4]['volunteers']==['p1'])
    page.locator('#overlap-cancel').click()
    check('In-dialog Undo restores entered data and history',stored(page)==original)
    check('Undo restores the comparison controls',page.locator('[name=keep-session]').first.is_enabled())
    # Selecting the sole-volunteer release explicitly previews the consequence.
    page.locator('[name=keep-session][value=s5]').check()
    check('Potential unstaffed session is explicit before saving','Chairs, stools & small fixes will need a volunteer.'==page.locator('#overlap-message').inner_text())
    snap(page,'after-cover-warning.png')
    page.get_by_role('button',name='Save assignment',exact=True).click()
    check('Releasing the sole volunteer updates coverage',stored(page)['sessions'][3]['volunteers']==[] and page.locator('#coverage').inner_text()=='5/6 covered')
    page.locator('#overlap-cancel').click();page.get_by_role('button',name='Close overlap',exact=True).click()
    # Filter, return and keyboard focus after both conflict rows leave the view.
    page.locator('#conflict-filter').click()
    page.locator('[data-id=s4] [data-overlap-person=p4]').click()
    page.get_by_role('button',name='Save assignment',exact=True).click()
    page.get_by_role('button',name='Done',exact=True).click()
    check('Overlap filter is retained when resolved records leave it',page.locator('.session').count()==2 and 'overlaps=1' in page.url)
    check('Focus returns to a visible next overlap',page.evaluate("document.activeElement.matches('.overlap-link')"))
    page.reload();check('Filter and saved change survive reload',page.locator('.session').count()==2 and 'overlaps=1' in page.url)
    page.locator('#undo').click();page.locator('#conflict-filter').click()
    check('Undo preserves original handover note',stored(page)==original)
    # Existing scheduling and note workflows.
    page.get_by_role('button',name='Edit Clothes worth keeping',exact=True).click()
    page.locator('#use-slot').click()
    check('Existing suggested move retains duration',page.locator('#start').input_value()=='10:45' and page.locator('#end').input_value()=='12:15')
    page.get_by_role('button',name='Save changes',exact=True).click()
    check('Existing time edit persists',stored(page)['sessions'][1]['start']=='10:45')
    page.locator('#undo').click()
    page.get_by_role('button',name='Notes for Chairs, stools & small fixes',exact=True).click()
    check('Entered handover note remains readable',original['sessions'][3]['notes'] in page.locator('#notes-s4').inner_text())
    page.get_by_role('button',name='Edit notes for Chairs, stools & small fixes',exact=True).click()
    page.locator('#note-text').fill(original['sessions'][3]['notes']+'\nBring tea at 13:00.')
    page.get_by_role('button',name='Save note',exact=True).click();page.reload()
    check('Note edits and expanded note context survive reload','Bring tea at 13:00.' in page.locator('#notes-s4').inner_text() and 'notes=s4' in page.url)
    snap(page,'after-handover.png')
    page.locator('#undo').click()
    check('Note Undo restores entered plan exactly',stored(page)==original)
    # Download the actual shareable schedule and CSV.
    page.locator('.export summary').click()
    with page.expect_download() as item:page.locator('#export-html').click()
    download=item.value;download.save_as(str(OUT/'mend-saturday-rota.html'))
    export=(OUT/'mend-saturday-rota.html').read_text()
    check('Shareable HTML includes every full session and the entered handover',all(s['title'].replace('&','&amp;') in export for s in original['sessions']) and original['sessions'][3]['notes'] in export)
    page.locator('.export summary').click()
    with page.expect_download() as item:page.locator('#export-csv').click()
    item.value.save_as(str(OUT/'mend-saturday-rota.csv'))
    check('CSV contains all six sessions',sum(s['title'] in (OUT/'mend-saturday-rota.csv').read_text() for s in original['sessions'])==6)
    share=ctx.new_page();share.goto(origin+'/evidence/mend-saturday-rota.html');snap(share,'after-export.png');share.close()
    # Filtered empty state and keyboard closing.
    page.locator('#filter').select_option('p2');page.locator('#conflict-filter').click()
    check('Filtered empty offers Show all sessions',page.locator('#empty').is_visible())
    page.locator('#clear-filter').click()
    check('Clear filters restores six sessions',page.locator('.session').count()==6)
    page.set_viewport_size({'width':320,'height':568})
    page.locator('[data-id=s1] [data-overlap-person=p1]').click()
    snap(page,'after-narrow-overlap.png');inspect(page,'narrow-overlap','#overlap-editor')
    check('No horizontal overflow at 320 px',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    page.keyboard.press('Escape')
    check('Escape returns focus to its originating conflict',page.evaluate("document.activeElement.matches('[data-id=s1] [data-overlap-person=p1]')"))
    page.set_viewport_size({'width':667,'height':375})
    page.locator('[data-id=s1] [data-overlap-person=p1]').click()
    snap(page,'after-landscape-overlap.png')
    check('Save remains reachable in short landscape',reach(page,'#overlap-apply'))
    page.get_by_role('button',name='Close overlap',exact=True).click()
    page.set_viewport_size({'width':1440,'height':900});page.goto(origin);snap(page,'after-desktop.png');inspect(page,'desktop-default')
    page.locator('[data-id=s1] [data-overlap-person=p1]').click();snap(page,'after-desktop-overlap.png')
    check('No application page errors',not REPORT['page_errors'],REPORT['page_errors'])
    browser.close()
except Exception as exc:
    REPORT['failure']={'type':type(exc).__name__,'message':str(exc),'trace':traceback.format_exc()}
finally:
    server.shutdown()
    REPORT['ended_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
    (OUT/'verification.json').write_text(json.dumps(REPORT,indent=2))
    print(json.dumps(REPORT,indent=2))
if 'failure' in REPORT: raise SystemExit(1)
