exec((__import__('pathlib').Path(__file__).parent/'capture.py').read_text().split('measurements=[]')[0])
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 context=browser.new_context(viewport={'width':1440,'height':960},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 page=context.new_page();page.clock.set_fixed_time(FIX['at']);page.goto(BASE)
 page.get_by_label('帳號',exact=True).fill(FIX['name']);page.get_by_label('密碼',exact=True).fill(SECRET);page.get_by_role('button',name='登入',exact=True).click()
 expect(page.locator('[data-overview-metric="sleep"] strong')).not_to_have_text('—',timeout=45000)
 for name in ['performance','editorial']:
  page.reload();expect(page.locator('[data-overview-metric="sleep"] strong')).not_to_have_text('—',timeout=45000)
  page.wait_for_timeout(500)
  if name=='performance':
   page.evaluate("""()=>{const g=document.querySelector('[data-overview-block-grid]');g.prepend(g.querySelector('[data-overview-block="workout"]'))}""")
   css=""":root{--bg:#10130f;--surface:#191e18;--raised:#242b21;--sidebar:#141912;--line:#333b2d;--muted:#a9b3a2;--accent:#cee983;--ink:#f1f2e9}
.overview-block-grid{gap:16px;align-items:stretch}.overview-layout-block[data-overview-block="workout"]{grid-row:span 3}.today-workout{height:100%;background:#e8edda;color:#20291d;border:0;padding:28px;border-radius:18px}.today-workout h2{font-size:38px;margin:16px 0}.today-workout-heading,.today-workout-advice a,.today-workout-heading>svg,.today-workout-status.active{color:#546247}.today-workout-preview li{border-color:#c2cbb4}.today-workout-preview span,.today-workout-preview small,.today-workout-progress{color:#58624e}.today-workout-progress strong{color:#20291d}.today-workout>.btn{background:#273321;color:#e5f5b4;margin-top:auto}.today-workout-progress progress::-webkit-progress-value{background:#4b6526}.today-health-values{height:100%;border-color:#30382b;background:transparent}.overview-layout-block>.today-health .today-health-values>a{min-height:128px;padding:16px}.today-health-values strong{font-size:42px}.today-quick{display:grid;grid-template-columns:1fr 1fr;padding:6px 16px}.today-quick-grip{grid-column:1/-1}.today-week,.today-energy{height:100%}.page-heading{margin-bottom:24px}"""
  else:
   css=""":root{--bg:#111414;--surface:#191e1e;--raised:#252e2b;--sidebar:#141a17;--line:#354039;--muted:#a3b0a7;--accent:#b4e9c3;--ink:#f1f4ee}
.overview-block-grid{gap:18px;align-items:stretch}.overview-layout-block[data-overview-block="workout"]{grid-column:span 12}.today-health-values{border:0;border-radius:0;background:transparent;border-bottom:1px solid var(--line)}.today-health-values strong{font-size:54px}.today-workout{display:grid;grid-template-columns:1fr 1fr;column-gap:70px;padding:30px 36px;background:var(--surface);border-radius:0;border-width:1px 0}.today-workout h2{font-size:38px}.today-workout-heading,.today-workout h2,.today-workout-advice,.today-workout-progress,.today-workout>.btn{grid-column:1}.today-workout-preview{grid-column:2;grid-row:1/6;margin:0;align-self:center}.today-workout-preview li{min-height:64px}.today-workout>.btn{max-width:300px;margin-top:16px}.today-quick{display:none}.today-week,.today-energy{height:100%}.today-heading-actions{font-size:13px}"""
  page.add_style_tag(content=css)
  page.screenshot(path=str(OUT/('direction-'+name+'.png')),animations='disabled')
 context.close();browser.close()
print('Two compositions rendered')
