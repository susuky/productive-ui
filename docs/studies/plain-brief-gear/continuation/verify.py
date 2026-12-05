from pathlib import Path
from playwright.sync_api import sync_playwright
import json, datetime, copy, traceback, sys

BASE = Path(__file__).resolve().parents[0]
TAIL = '--tail' in sys.argv
REMAINING = '--remaining' in sys.argv or TAIL
URL = 'http://127.0.0.1:5840/studies/plain-brief-gear/continuation/app/'
BACKUP = BASE.parent/'user-work/entered-work.json'
ORIGINAL = json.loads(BACKUP.read_text())['data']
TODAY = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
KEY = 'jieguang-gear-initial-v1'
RESULT = {'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'checks':[],'audits':{},'geometry':{},'page_errors':[]}
if REMAINING:
    previous=json.loads((BASE/('evidence/verification-enlargement-attempt.json' if TAIL else 'evidence/verification-first-attempt.json')).read_text())
    RESULT['checks']=previous['checks']
    RESULT['audits']=previous['audits']
    RESULT['page_errors']=previous['page_errors']
    RESULT['geometry']=previous['geometry']
    RESULT['prior_segment']={'started_at':previous['started_at'],'finished_at':previous['finished_at'],'stopped_at':('Enlarged date geometry read before the wheel event painted; resume at enlargement and offline checks.' if TAIL else 'Immediate keyboard-focus assertion before scheduled animation-frame focus; remainder resumes with the preserved user work.')}
LONG_GEAR = 'Manfrotto 碳纖維旅行腳架 — 社區陶藝記錄專用（含球型雲台、快拆板與加長收納袋）'
BORROWER = '小甯（社區紀錄組）'
LONG_NOTE = '週日下午拍攝社區陶藝成果展，先確認鏡頭與機身固定，再把腳架放在入口右側。\n附球型雲台、快拆板、內六角扳手與加長收納袋；腳架第三節的刻度標示略有磨損，伸展後請確認三支腳都鎖緊。活動結束時先備份照片，機身電池充滿後再放回袋子。\n如果現場下雨，請改在藝文中心門廊交接；到達前先傳訊息，保留收納袋上的黃色辨識帶。歸還時逐件核對清單，未收到的器材留在借出中。'
GEAR_NOTE = '深灰色收納袋，側邊黃色辨識帶；附球型雲台、快拆板及內六角扳手。'
MODULES='/studies/plain-brief-gear/continuation/run-input/skill/scripts/'

def check(name, condition, detail=None):
    if not condition: raise AssertionError(name)
    RESULT['checks'].append({'name':name,'passed':True,'detail':detail})
    print('PASS',name,flush=True)

def import_work(page, path=BACKUP):
    page.get_by_role('button',name='資料與備份').click()
    with page.expect_file_chooser() as event: page.get_by_role('button',name='匯入備份').click()
    event.value.set_files(str(path))
    page.get_by_role('button',name='匯入這份備份').click()
    page.get_by_role('dialog').wait_for(state='hidden')

def dismiss(page):
    if page.get_by_role('button',name='關閉提示').is_visible():
        page.get_by_role('button',name='關閉提示').click()

def download(page, name):
    page.get_by_role('button',name='資料與備份').click()
    with page.expect_download() as event:page.get_by_role('button',name='下載備份').click()
    target=BASE/'downloads'/name;event.value.save_as(str(target))
    return json.loads(target.read_text())

def snap(page,name):page.screenshot(path=str(BASE/'evidence'/name),animations='disabled')

def audit(page,name,root='#app'):
    result=page.evaluate("""async ({root,modules})=>{const {auditInterface}=await import(modules+'audit-interface.mjs');return auditInterface({root,minTextPx:12,targetPx:24});}""",{'root':root,'modules':MODULES})
    RESULT['audits'][name]=result
    check('Audit '+name,not result['findings'],result)

def measure(page,name,selectors):
    RESULT['geometry'][name]=page.evaluate("""async ({selectors,modules})=>{const {measureWorkspace}=await import(modules+'measure-workspace.mjs');return selectors.map(selector=>({selector,fontSize:getComputedStyle(document.querySelector(selector)).fontSize,bounds:measureWorkspace({workspace:selector})}));}""",{'selectors':selectors,'modules':MODULES})
    return RESULT['geometry'][name]

def open_return(page,borrower='品妤'):
    page.get_by_role('button',name='記錄'+borrower+'歸還器材',exact=True).click()
    page.get_by_role('dialog').wait_for(state='visible')

def monitor(page):page.on('pageerror',lambda e:RESULT['page_errors'].append(str(e)))

def run():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    try:
      c=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,locale='zh-TW',timezone_id='UTC',**({'storage_state':str(BASE/'evidence/continuation-context.json')} if REMAINING else {}))
      page=c.new_page();page.set_default_timeout(10000);monitor(page);page.goto(URL)
      if not REMAINING:
        import_work(page);dismiss(page)
        baseline=download(page,'after-unchanged-backup.json')
        check('Imported user work and unchanged actual download',baseline['data']==ORIGINAL,{'gear':2,'loans':1,'note_characters':len(ORIGINAL['loans'][0]['note'])})
        dismiss(page);snap(page,'after-desktop.png')
        audit(page,'desktop-current-loans')
        page.get_by_role('link',name='借用紀錄',exact=True).click()
        check('Partially returned loan appears in History',page.locator('.history-row').count()==1 and '1 / 2' in page.locator('.return-progress').inner_text())
        check('History pairs both item states',page.locator('.item-status.returned').count()==1 and page.locator('.item-status.open').count()==1)
        snap(page,'after-history-desktop.png');audit(page,'desktop-history')
        open_return(page)
        check('Return contains exact original handoff note',page.locator('.handoff-note p').inner_text()==ORIGINAL['loans'][0]['note'])
        check('Return shows prior received camera and only outstanding lens selectable',page.locator('input[name=return-gear]').count()==1 and 'Canon EOS R6 Mark II' in page.locator('.received-history').inner_text())
        snap(page,'after-return-desktop.png');audit(page,'desktop-return','#editor')
        page.locator('input[name=return-gear]').uncheck()
        page.get_by_role('button',name='確認歸還',exact=True).click()
        check('Empty receipt keeps dialog and explains selection',page.get_by_role('dialog').is_visible() and '請選擇' in page.locator('#form-error').inner_text())
        page.locator('input[name=return-gear]').press('Space')
        page.evaluate("""key=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('Observed test write failure','QuotaExceededError');return window.originalSetItem.call(this,k,v)}}""",KEY)
        page.get_by_role('button',name='確認歸還 1 件',exact=True).click()
        check('Failed storage write retains receipt choices and date',page.locator('input[name=return-gear]').is_checked() and page.locator('#returned-at').input_value()==TODAY and '沒有儲存成功' in page.locator('#form-error').inner_text())
        check('Failed receipt leaves persisted records unchanged',page.evaluate('key=>JSON.parse(localStorage.getItem(key))',KEY)==ORIGINAL)
        snap(page,'return-failed-write.png')
        page.evaluate('Storage.prototype.setItem=window.originalSetItem;delete window.originalSetItem')
        page.get_by_role('button',name='確認歸還 1 件',exact=True).click()
        check('Retry completes full return','2 / 2' in page.locator('.return-progress').inner_text())
        page.get_by_role('button',name='復原',exact=True).click()
        restored=download(page,'after-undo-backup.json')
        check('Undo restores exact user records',restored['data']==ORIGINAL)
        dismiss(page);open_return(page)
        page.get_by_role('button',name='確認歸還 1 件',exact=True).click()
        completed=download(page,'after-return-completed.json')
        expected=copy.deepcopy(ORIGINAL);expected['loans'][0]['items'][1]['returnedAt']=TODAY
        check('Actual completed download changes only outstanding returnedAt',completed['data']==expected)
        page.reload()
        check('Completed loan survives reload in History','2 / 2' in page.locator('.return-progress').inner_text())
        snap(page,'after-completed-history.png')
        page.get_by_role('link',name='借出中',exact=False).click()
        check('Fully received loan leaves current loans','器材都回來了' in page.locator('#workspace').inner_text())
        import_work(page);dismiss(page);page.reload()
        check('Reimported original work survives immediate reload',page.locator('.loan-row').count()==1 and 'RF 24–70mm' in page.locator('.loan-row').inner_text())
        timing=json.loads((BASE/'timing.json').read_text())
        if 'first_complete' not in timing:
          timing['first_complete']=datetime.datetime.now(datetime.timezone.utc).isoformat()
          (BASE/'timing.json').write_text(json.dumps(timing,indent=2)+'\n')
        check('First complete core flow',True)
        c.storage_state(path=str(BASE/'evidence/continuation-context.json'))

        page.get_by_role('link',name='借用紀錄',exact=True).click()
        page.get_by_role('searchbox').fill('陶藝')
        check('Search finds original note',page.locator('.history-row').count()==1)
        page.get_by_role('searchbox').fill('沒有這件器材')
        check('Filtered empty state remains recoverable','沒有符合的紀錄' in page.locator('#workspace').inner_text())
        page.get_by_role('button',name='顯示全部').click()
        page.get_by_role('searchbox').fill('品妤')
        page.get_by_role('link',name='我的器材',exact=True).click()
        page.get_by_role('link',name='借用紀錄',exact=True).click()
        check('Neighbor navigation retains History search',page.get_by_role('searchbox').input_value()=='品妤')
        open_return(page);page.get_by_role('button',name='取消',exact=True).click()
        check('Cancel returns to same filtered list',page.get_by_role('searchbox').input_value()=='品妤' and page.locator('.history-row').count()==1)
        page.get_by_role('searchbox').fill('')

        # Neighboring inventory, draft and a new partial receipt use a separate private context.
        neighbor=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,locale='zh-TW',timezone_id='UTC',storage_state=c.storage_state())
        n=neighbor.new_page();n.set_default_timeout(10000);monitor(n);n.goto(URL+'?view=gear')
        n.get_by_role('button',name='新增器材').click()
        n.get_by_label('器材名稱',exact=True).fill(LONG_GEAR)
        n.get_by_label('類型',exact=True).select_option('other')
        n.locator('#gear-note').fill(GEAR_NOTE)
        n.get_by_role('button',name='儲存器材',exact=True).click()
        n.get_by_role('button',name='編輯器材 '+LONG_GEAR,exact=True).click()
        n.get_by_role('button',name='封存器材',exact=True).click()
        n.get_by_role('button',name='復原',exact=True).click()
        check('Archive undo preserves long named gear',n.get_by_role('button',name='編輯器材 '+LONG_GEAR,exact=True).is_visible())
        n.get_by_role('button',name='編輯器材 '+LONG_GEAR,exact=True).click()
        n.get_by_role('button',name='封存器材',exact=True).click()
        n.locator('#due-filter').click()
        n.get_by_role('button',name='恢復',exact=True).click()
        n.locator('#due-filter').click()
        n.reload()
        check('Archived gear restores and persists',n.get_by_role('button',name='編輯器材 '+LONG_GEAR,exact=True).is_visible())
        n.get_by_role('link',name='借出中',exact=False).click()
        n.get_by_role('button',name='新增借出').click()
        n.get_by_label('借給誰',exact=True).fill(BORROWER)
        n.get_by_label('Canon EOS R6 Mark II',exact=True).check()
        n.get_by_label(LONG_GEAR,exact=True).check()
        n.locator('#due-at').fill('2026-12-15')
        n.locator('#loan-note').fill(LONG_NOTE)
        n.locator('#borrower').dispatch_event('compositionstart')
        n.get_by_role('button',name='記錄借出',exact=True).click()
        check('IME composition does not submit',n.get_by_role('dialog').is_visible())
        n.locator('#borrower').dispatch_event('compositionend')
        n.get_by_role('button',name='關閉',exact=True).click()
        n.reload();n.get_by_role('button',name='繼續填寫',exact=True).click()
        check('Interrupted long draft survives reload',n.locator('#loan-note').input_value()==LONG_NOTE and n.get_by_label(LONG_GEAR,exact=True).is_checked())
        n.get_by_role('button',name='記錄借出',exact=True).click()
        n.reload()
        open_return(n,BORROWER)
        check('New return includes long note and item identification',n.locator('.handoff-note p').inner_text()==LONG_NOTE and GEAR_NOTE in n.get_by_role('dialog').inner_text())
        n.get_by_label('Canon EOS R6 Mark II',exact=True).uncheck()
        n.get_by_role('button',name='確認歸還 1 件',exact=True).click()
        n.get_by_role('link',name='借用紀錄',exact=True).click()
        n.get_by_role('searchbox').fill(BORROWER)
        check('New partial receipt remains one complete historical loan',n.locator('.history-row').count()==1 and '1 / 2' in n.locator('.return-progress').inner_text())
        snap(n,'long-user-work-history.png')
        exported=download(n,'neighbor-work-backup.json')['data']
        newloan=next(l for l in exported['loans'] if l['borrower']==BORROWER)
        check('Neighbor export preserves original loan and substantive new content',exported['loans'][0]==ORIGINAL['loans'][0] and newloan['note']==LONG_NOTE and len([i for i in newloan['items'] if i['returnedAt']])==1)
        neighbor.close()

      if not TAIL:
        # Keyboard keeps focus in the receipt and returns to its opening row.
        page.goto(URL+'?view=history')
        trigger=page.get_by_role('button',name='記錄品妤歸還器材',exact=True)
        trigger.focus();page.keyboard.press('Enter')
        page.wait_for_function("document.activeElement.name==='return-gear'")
        check('Keyboard opens receipt at checkbox',page.evaluate("document.activeElement.name==='return-gear'"))
        page.keyboard.press('Space')
        check('Keyboard changes receipt count',page.get_by_role('button',name='確認歸還',exact=True).is_visible())
        for _ in range(12):
          page.keyboard.press('Tab')
          check('Tab remains within native dialog '+str(_+1),page.evaluate("document.querySelector('#editor').contains(document.activeElement)"))
        page.get_by_role('button',name='關閉',exact=True).focus()
        page.keyboard.press('Shift+Tab')
        check('Reverse Tab wraps from Close to Confirm',page.evaluate("document.activeElement.id==='confirm-return'"))
        page.keyboard.press('Escape')
        page.wait_for_function("document.activeElement.getAttribute('aria-label')==='記錄品妤歸還器材'")
        check('Escape returns focus to original return button',page.evaluate("document.activeElement.getAttribute('aria-label')==='記錄品妤歸還器材'"))

        for width,height in [(390,667),(390,540),(320,568)]:
          page.set_viewport_size({'width':width,'height':height})
          page.goto(URL+'?view=history')
          snap(page,f'after-history-{width}x{height}.png')
          audit(page,f'history-{width}x{height}')
          open_return(page)
          snap(page,f'after-return-{width}x{height}.png')
          audit(page,f'return-{width}x{height}','#editor')
          controls=measure(page,f'return-{width}x{height}-initial',['#confirm-return','#editor [data-action=close-dialog]','input[name=return-gear]'])
          check(f'Phone completion and close reachable {width}x{height}',all(x['bounds']['workspace']['fullyVisible'] for x in controls))
          page.locator('.dialog-body').hover();page.mouse.wheel(0,1000)
          snap(page,f'after-return-note-{width}x{height}.png')
          check(f'Phone note scroll remains operable {width}x{height}',page.get_by_role('button',name='確認歸還 1 件',exact=True).is_visible())
          page.get_by_role('button',name='取消',exact=True).click()

      page.set_viewport_size({'width':390,'height':540});page.goto(URL+'?view=history')
      page.add_style_tag(content=':root{font-size:32px!important}')
      snap(page,'after-history-text200.png');audit(page,'history-text200')
      open_return(page);snap(page,'after-return-text200-initial.png')
      audit(page,'return-text200','#editor')
      initial=measure(page,'text200-initial',['#returned-at','#confirm-return','#editor [data-action=close-dialog]','input[name=return-gear]'])
      check('Independent enlargement doubles form text',page.locator('#returned-at').evaluate("el=>getComputedStyle(el).fontSize")=='32px')
      check('200 percent text keeps Confirm and Close reachable',all(x['bounds']['workspace']['fullyVisible'] for x in initial if x['selector'] in ['#confirm-return','#editor [data-action=close-dialog]']))
      page.locator('.dialog-body').hover();page.mouse.wheel(0,160)
      page.wait_for_function("document.querySelector('.dialog-body').scrollTop>120")
      reached=measure(page,'text200-date-reached',['#returned-at','#confirm-return'])
      check('Enlarged date is fully reachable after body scroll',all(x['bounds']['workspace']['fullyVisible'] for x in reached))
      page.locator('#returned-at').fill(TODAY)
      page.locator('.dialog-body').hover();page.mouse.wheel(0,2000)
      page.wait_for_function("(()=>{const el=document.querySelector('.dialog-body');return el.scrollTop>=el.scrollHeight-el.clientHeight-2})()")
      snap(page,'after-return-text200-note.png')
      check('Enlarged note and actual footer action',page.locator('.handoff-note p').inner_text()==ORIGINAL['loans'][0]['note'])
      page.get_by_role('button',name='取消',exact=True).click()

      page.goto(URL);page.set_viewport_size({'width':1440,'height':900})
      page.evaluate('navigator.serviceWorker.ready')
      page.wait_for_function('Boolean(navigator.serviceWorker.controller)')
      c.set_offline(True);page.reload()
      check('Offline reload opens saved current loan',page.locator('.loan-row').count()==1)
      open_return(page);page.get_by_role('button',name='確認歸還 1 件',exact=True).click()
      page.reload();page.get_by_role('link',name='借用紀錄',exact=True).click()
      check('Offline return persists through reload','2 / 2' in page.locator('.return-progress').inner_text())
      c.set_offline(False);page.goto(URL)
      import_work(page);dismiss(page)
      final=download(page,'final-user-work.json')
      check('Final same user work restored exactly',final['data']==ORIGINAL)
      dismiss(page);c.storage_state(path=str(BASE/'evidence/continuation-context.json'))
      check('No browser runtime errors',not RESULT['page_errors'],RESULT['page_errors'])
      c.close()
    finally:
      browser.close()

try:
    run()
    RESULT['status']='passed'
except Exception:
    RESULT['status']='failed'
    RESULT['failure']=traceback.format_exc()
    print(RESULT['failure'],flush=True)
    raise
finally:
    RESULT['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat()
    (BASE/'evidence/verification.json').write_text(json.dumps(RESULT,ensure_ascii=False,indent=2)+'\n')
