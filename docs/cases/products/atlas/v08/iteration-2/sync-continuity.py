exec((__import__('pathlib').Path(__file__).parent/'capture.py').read_text().split('measurements=[]')[0])
FIX=json.loads((OUT/'journeys/fixture.json').read_text())
report={'account':FIX['name'],'checks':[],'pageErrors':[],'sync':[]}
def save(): (OUT/'sync-continuity-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
def check(name,condition,data=None):
 report['checks'].append({'name':name,'passed':bool(condition),'data':data});save()
 assert condition,name
def observe(page,label):
 page.on('pageerror',lambda e:report['pageErrors'].append({'page':label,'message':str(e)}))
 def response(r):
  if '/sync/' in r.url:
   item={'context':label,'path':r.url.split('?')[0].replace(BASE,''),'status':r.status}
   if r.status>=400:
    try:item['error']=r.json()
    except:pass
   report['sync'].append(item);save()
 page.on('response',response)
 page.clock.set_fixed_time(FIX['at'])
 page.set_default_timeout(20000)
def login(page):
 page.goto(BASE);page.get_by_label('帳號',exact=True).fill(FIX['name']);page.get_by_label('密碼',exact=True).fill(SECRET);page.get_by_role('button',name='登入',exact=True).click()
 expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
 expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
def route(page,path):page.goto(BASE+'/#'+path)
def reauth(page):
 page.locator('.sync-indicator').click()
 dialog=page.get_by_role('dialog');expect(dialog).to_be_visible()
 dialog.get_by_label('密碼',exact=True).fill(SECRET)
 dialog.get_by_role('button',name='重新登入',exact=True).click()
 expect(dialog).to_have_count(0,timeout=45000)
 expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 opts={'viewport':{'width':390,'height':640},'locale':'zh-TW','timezone_id':'Asia/Taipei','service_workers':'block','has_touch':True,'is_mobile':True}
 context=browser.new_context(**opts);page=context.new_page();observe(page,'original-client');login(page)
 fresh=browser.new_context(**opts);second=fresh.new_page();observe(second,'fresh-login');login(second)
 # A cookies/localStorage-only Playwright state omits the device IndexedDB.
 raw=context.storage_state(indexed_db=False)
 cookie_only={'cookies':raw['cookies'],'origins':[{'origin':o['origin'],'localStorage':o.get('localStorage',[])} for o in raw['origins']]}
 bad=browser.new_context(storage_state=cookie_only,**opts);badpage=bad.new_page();observe(badpage,'cookie-only');badpage.goto(BASE)
 expect(badpage.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
 check('cookie-only state can read before first mutation',True,{'indexedDBIncluded':False})
 route(badpage,'/train?session='+FIX['activeId'])
 planned=badpage.locator('.routine-block').first.locator('.training-pending-row[data-record-status=planned]').first
 expect(planned).to_be_visible();set_id=planned.get_attribute('data-draft-id')
 planned.locator('input[name=weight]').fill('72.5');planned.locator('input[name=reps]').fill('5');planned.locator('select[name=effort]').select_option('8')
 planned.locator('.set-number button').first.click()
 expect(badpage.locator('[data-draft-id="'+set_id+'"]')).to_have_attribute('data-record-status','completed')
 expect(badpage.locator('.sync-indicator')).to_contain_text('需重新登入',timeout=45000)
 check('cookie-only first mutation gives actionable DEVICE_MISMATCH',any(x['context']=='cookie-only' and x['status']==403 and 'DEVICE_MISMATCH' in json.dumps(x.get('error',{})) for x in report['sync']),[x for x in report['sync'] if x['context']=='cookie-only' and x['status']>=400])
 badpage.screenshot(path=str(OUT/'journeys/cookie-only-reauth-390.png'))
 badpage.reload();expect(badpage.locator('.routine-block').first).to_be_visible()
 badpage.locator('.routine-block').first.locator('.set-completed-toggle').click()
 row=badpage.locator('[data-draft-id="'+set_id+'"]')
 expect(row.locator('input[name=weight]')).to_have_value('72.5');expect(row.locator('input[name=reps]')).to_have_value('5');expect(row.locator('select[name=effort]')).to_have_value('8')
 check('pending local set survives reload before reauthentication',True,{'set':set_id,'weight':72.5,'reps':5,'rpe':8})
 expect(badpage.locator('.sync-indicator')).to_contain_text('需重新登入',timeout=45000)
 badpage.screenshot(path=str(OUT/'journeys/local-pending-reauth-390.png'))
 try: reauth(badpage)
 except Exception:
  badpage.screenshot(path=str(OUT/'journeys/reauth-current-390.png'))
  private=Path('/home/nvidia/ping/training-atlas/.state/atlas-v08/iteration-2/pending-state.json')
  private.write_text(json.dumps(bad.storage_state(indexed_db=True)));private.chmod(0o600)
  save();raise
 check('same-account reauthentication pushes local outbox',True)
 badpage.reload();expect(badpage.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
 badpage.locator('.routine-block').first.locator('.set-completed-toggle').click()
 expect(badpage.locator('[data-draft-id="'+set_id+'"] input[name=weight]')).to_have_value('72.5')
 check('recovered first-use client survives immediate reload',True)
 third=browser.new_context(**opts);thirdpage=third.new_page();observe(thirdpage,'server-verification');login(thirdpage)
 route(thirdpage,'/train?session='+FIX['activeId']);expect(thirdpage.locator('.routine-block').first).to_be_visible()
 thirdpage.locator('.routine-block').first.locator('.set-completed-toggle').click()
 serverrow=thirdpage.locator('[data-draft-id="'+set_id+'"]')
 expect(serverrow.locator('input[name=weight]')).to_have_value('72.5');expect(serverrow.locator('input[name=reps]')).to_have_value('5');expect(serverrow.locator('select[name=effort]')).to_have_value('8')
 check('fresh device reads exact recovered set from server',True)
 route(thirdpage,'/overview');expect(thirdpage.locator('.today-workout-progress')).to_contain_text('3 / 12')
 check('overview progress reflects recovered set',True)
 thirdpage.screenshot(path=str(OUT/'journeys/recovered-overview-390.png'))
 check('no runtime page errors',not report['pageErrors'])
 for c in [third,bad,fresh,context]:c.close()
 browser.close()
save();print(json.dumps(report,ensure_ascii=False))
