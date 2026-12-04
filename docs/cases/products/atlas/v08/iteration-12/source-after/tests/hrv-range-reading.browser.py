"""Replay HRV range editing, chart selection and actual source-return context."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
setup_path=Path(os.environ['ATLAS_TEST_SETUP'])
setup=json.loads(setup_path.read_text())
out=Path(os.environ['ATLAS_TEST_OUTPUT']);out.mkdir(parents=True,exist_ok=True)
skill=Path(os.environ['ATLAS_TEST_SKILL'])
audit_source=(skill/'scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
measure_source=(skill/'scripts/measure-workspace.mjs').read_text().replace('export function measureWorkspace','function measureWorkspace')
checks=[];audits=[];errors=[]
def record(name,**data):
 checks.append({'name':name,'passed':True,**data});(out/'checks-progress.json').write_text(json.dumps({'checks':checks,'audits':audits,'browserErrors':errors},ensure_ascii=False,indent=2));print('PASS '+name,flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,channel='chrome')
 ctx=browser.new_context(storage_state=setup['state'],viewport={'width':390,'height':640},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block',has_touch=True)
 p=ctx.new_page();p.set_default_timeout(10000);p.clock.set_fixed_time(setup['at']);p.on('pageerror',lambda e:errors.append(str(e)))
 def settle():
  expect(p.locator('.daily-detail-reading strong')).not_to_have_text('—',timeout=45000)
  p.evaluate('document.fonts.ready')
 def visit(route):
  p.goto(setup['baseUrl']+'/#'+route);settle()
 def audit(name):
  result=p.evaluate('options=>{'+audit_source+';return auditInterface(options)}',{'root':'.main-content'})
  audits.append({'name':name,**result})
  assert not result['findings'],result['findings']
 def snap(name):
  p.screenshot(path=str(out/(name+'.png')))
  (out/(name+'.txt')).write_text(p.locator('body').inner_text())
 visit('/body/night?metric=hrv&date=2026-12-04')
 expect(p.locator('.trend-period-key')).to_have_text('7日平均 · %較前段')
 expect(p.locator('.daily-detail-reading strong')).to_have_text('67.6 ms')
 audit('default-390')
 for days,label in [('90','30日平均 · %較前段'),('7',None),('28','7日平均 · %較前段')]:
  p.get_by_role('button',name=days+' 天',exact=True).click();settle()
  assert 'days='+days in p.url
  if label:expect(p.locator('.trend-period-key')).to_have_text(label)
  else:expect(p.locator('.trend-period-key')).to_have_count(0)
 record('period legend follows actual 7/30-day block semantics')
 custom=p.get_by_role('button',name='自訂',exact=True)
 start=p.get_by_label('開始',exact=True);end=p.get_by_label('結束',exact=True)
 original=p.url
 custom.focus();custom.press('Enter');expect(start).to_be_focused()
 assert p.url==original
 start.fill('2026-11-20');end.fill('2026-11-19')
 expect(p.get_by_role('button',name='套用',exact=True)).to_be_disabled()
 end.fill('2026-12-03')
 end.press('Escape');expect(custom).to_be_focused();expect(start).to_have_count(0)
 assert p.url==original
 record('custom draft opens with field focus; invalid range is disabled; Escape restores trigger without navigation')
 custom.press('Enter');expect(start).to_be_focused()
 expect(start).to_have_value('2026-11-07');expect(end).to_have_value('2026-12-04')
 start.fill('2026-11-20');end.fill('2026-12-03');end.press('Enter');settle()
 expect(start).to_have_count(0);expect(custom).to_be_focused()
 assert 'days=custom' in p.url and 'from=2026-11-20' in p.url and 'to=2026-12-03' in p.url
 expect(p.locator('.daily-detail-reading strong')).to_have_text('71.3 ms')
 applied=p.url
 record('Enter applies exact custom dates and closes editor at its existing trigger',url=p.url,reading=p.locator('.daily-detail-reading').inner_text())
 p.evaluate('window.scrollTo(0,0)')
 workspace=p.evaluate('options=>{'+measure_source+';return measureWorkspace(options)}',{'workspace':'.daily-detail-chart','records':'.daily-trend-plot','text':'.daily-detail-reading strong'})
 assert workspace['records']['fullyVisible']==1,workspace
 audit('custom-applied-390')
 record('custom applied chart is fully visible and sampled reachable at 390x640',measurement=workspace)
 p.locator('.daily-detail-history summary').click()
 rows=p.locator('.daily-detail-history tbody tr').all()
 known={row.locator('td').nth(0).inner_text():row.locator('td').nth(1).inner_text() for row in rows}
 p.locator('.daily-detail-history summary').click()
 plot=p.locator('.daily-trend-plot')
 plot.focus();plot.press('Home')
 expect(p.locator('.daily-detail-reading time')).to_have_attribute('datetime','2026-11-20')
 assert p.locator('.daily-detail-reading strong').inner_text()==known['2026-11-20']
 plot.press('ArrowRight')
 expect(p.locator('.daily-detail-reading time')).to_have_attribute('datetime','2026-11-21')
 assert p.locator('.daily-detail-reading strong').inner_text()==known['2026-11-21']
 box=plot.bounding_box()
 p.touchscreen.tap(box['x']+box['width']-10,box['y']+box['height']/2)
 expect(p.locator('.daily-detail-reading time')).to_have_attribute('datetime','2026-12-03')
 assert p.locator('.daily-detail-reading strong').inner_text()==known['2026-12-03']
 plot.focus();plot.press('Home');plot.press('ArrowRight')
 selected=p.url;reading=p.locator('.daily-detail-reading').inner_text()
 p.set_viewport_size({'width':320,'height':568});settle()
 assert p.url==selected and p.locator('.daily-detail-reading').inner_text()==reading, {'actual':p.url,'expected':selected,'reading':p.locator('.daily-detail-reading').inner_text(),'expectedReading':reading}
 record('keyboard and touch select the exact source-day value; selection survives resize',selected=selected,reading=reading)
 sleep=p.get_by_role('link',name='查看這晚睡眠',exact=True)
 sleep_href=sleep.get_attribute('href')
 sleep.click();expect(p.locator('.health-heading h1')).to_have_text('睡眠')
 assert 'date=2026-11-21' in sleep_href and 'from=2026-11-21' in p.url and 'to=2026-11-21' in p.url, {'actual':p.url,'href':sleep_href,'selected':selected,'reading':reading}
 p.get_by_role('link',name='返回',exact=True).click();settle()
 expect(p.locator('.daily-detail-reading time')).to_have_attribute('datetime','2026-11-21')
 expect(p.locator('.daily-detail-reading strong')).to_have_text(known['2026-11-21'])
 snap('return-state-'+str(len(checks)))
 assert p.url==selected and p.locator('.daily-detail-reading').inner_text()==reading, {'actual':p.url,'expected':selected,'reading':p.locator('.daily-detail-reading').inner_text(),'expectedReading':reading}
 p.reload();settle();assert p.url==selected and p.locator('.daily-detail-reading').inner_text()==reading, {'actual':p.url,'expected':selected,'reading':p.locator('.daily-detail-reading').inner_text(),'expectedReading':reading}
 expect(start).to_have_count(0)
 record('selected night sleep detail, Back and reload retain range, selected day and exact HRV',sleepHref=sleep_href,returned=p.url)
 detail=p.get_by_role('link',name='量測明細',exact=True)
 href=detail.get_attribute('href')
 detail.click()
 expect(p.locator('.health-heading h1')).to_be_visible()
 p.wait_for_timeout(300)
 assert '/body/vitals?' in p.url and 'date=2026-11-21' in href and 'from=2026-11-21' in p.url and 'to=2026-11-21' in p.url and 'record=' in p.url
 source_body=p.locator('body').inner_text()
 snap('selected-source-detail-320')
 expect(p.get_by_role('dialog')).to_contain_text('64.086 ms')
 expect(p.get_by_role('dialog')).to_contain_text('2026-11-21')
 p.keyboard.press('Escape');expect(p.get_by_role('dialog')).to_have_count(0)
 p.get_by_role('link',name='返回',exact=True).click();settle()
 expect(p.locator('.daily-detail-reading time')).to_have_attribute('datetime','2026-11-21')
 expect(p.locator('.daily-detail-reading strong')).to_have_text(known['2026-11-21'])
 snap('return-state-'+str(len(checks)))
 assert p.url==selected and p.locator('.daily-detail-reading').inner_text()==reading, {'actual':p.url,'expected':selected,'reading':p.locator('.daily-detail-reading').inner_text(),'expectedReading':reading}
 p.reload();settle();assert p.url==selected
 record('actual measurement record opens and returns to the same selected chart',href=href,visibleSourceDetail=source_body,returned=p.url)
 p.evaluate('window.scrollTo(0,0)')
 assert p.locator('.health-heading h1').evaluate("(e)=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length}") == 1
 expect(p.locator('.health-device-standalone')).not_to_be_visible()
 menu=p.locator('.health-more > summary')
 menu.click()
 device=p.get_by_role('button',name='裝置與同步',exact=True)
 expect(device).to_be_visible();device.click()
 expect(p.get_by_role('dialog')).to_be_visible()
 p.keyboard.press('Escape')
 expect(p.get_by_role('dialog')).to_have_count(0)
 audit('narrow-header-after-device')
 record('320px title stays on one line and device action works through the existing menu')
 p.set_viewport_size({'width':390,'height':360})
 custom.click();expect(start).to_be_focused()
 start.fill('2026-11-20');end.fill('2026-12-03');end.focus()
 p.wait_for_timeout(100)
 focus_geometry=p.evaluate("""()=>{const e=document.activeElement,r=e.getBoundingClientRect();const nav=document.querySelector('.mobile-nav');const edge=nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().top:innerHeight;const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {tag:e.tagName,top:r.y,bottom:r.bottom,unobstructedBottom:edge,centerReachable:hit===e||e.contains(hit)}}""")
 snap('custom-focused-390x360')
 assert focus_geometry['centerReachable'] and focus_geometry['top']>=0 and focus_geometry['bottom']<=focus_geometry['unobstructedBottom']+.5,focus_geometry
 end.press('Enter');settle()
 expect(custom).to_be_focused();expect(start).to_have_count(0)
 record('date editing and Enter work in a reduced 390x360 viewport',geometry=focus_geometry,method='Headless reduced viewport; physical software keyboard not invoked')
 p.set_viewport_size({'width':390,'height':640});p.reload();settle();expect(start).to_have_count(0)
 p.evaluate('window.scrollTo(0,0)')
 audit('custom-reloaded-390')
 ctx.close();browser.close()
 assert not errors,errors
(out/'checks.json').write_text(json.dumps({'checks':checks,'audits':audits,'browserErrors':errors},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':len(checks),'audits':len(audits),'browserErrors':errors},ensure_ascii=False))
