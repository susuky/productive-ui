# -*- coding: utf-8 -*-
"""Matched public fixtures and real browser journeys for the isolated learning refinements."""
import argparse,asyncio,json,os,shutil
from pathlib import Path
from playwright.async_api import async_playwright,expect
PARSER=argparse.ArgumentParser()
PARSER.add_argument('--root',type=Path,required=True)
PARSER.add_argument('--phase',choices=['before','current'],default='current')
PARSER.add_argument('--chrome',default=shutil.which('google-chrome') or 'C:/Program Files/Google/Chrome/Application/chrome.exe')
PARSER.add_argument('--verify',action='store_true')
PARSER.add_argument('--product',choices=['all','system-design','dsa'],default='all')
args=PARSER.parse_args()
FIXTURES={
'system-design':{
'heading':'上傳完成後，任務還會繼續',
'paragraphs':['一個文件服務要把上傳的檔案轉成縮圖。網站先回傳任務編號，再由背景工作者處理；使用者可以離開頁面，稍後用相同編號查看結果。沿著圖中的流程，觀察哪個角色接收要求、哪個角色保存狀態，以及處理失敗時應該從哪裡繼續。','把任務分成等待、處理、完成與失敗四種狀態。重試要沿用原本的任務編號，避免重複產生結果；查詢頁則根據保存的狀態，告訴使用者目前可以繼續哪一步。'],
'scene_heading':'縮圖服務：追蹤一筆背景任務','phase':'建立任務','narrative':'先固定每天的工作量，再沿著接收、處理與保存結果的順序，查看每個角色的責任。'},
'dsa':{
'heading':'先確認輸入，再定義輸出',
'paragraphs':['給定 <code>[6, 2, 6]</code>，找最大值可以回傳 6，也可以回傳位置。先寫下呼叫端要拿結果做什麼，再決定函式應該交回哪一種資料。','如果需要的是索引，請把重複值的規則也寫進契約。例如：保留第一次出現的位置，空陣列回傳空值，讓下一段程式可以直接使用這個結果。','先列出幾組輸入與預期輸出，再開始寫迴圈。比較資料規模時，同時記下資料筆數與查詢次數，用實際的操作次數判斷是否值得預先整理資料。'],
'question':'要取最大值最後一次出現的位置，<code>[4, 9, 9]</code> 應該回傳哪個索引？',
'answer':'回傳索引 2。比較值相等時更新位置，最後保留的就是最大值最後一次出現的位置。'}}
APPLY_FIXTURE="""fixture => {
 const unit=[...document.querySelectorAll('.lesson-unit')].find(e=>e.getClientRects().length);
 unit.querySelector('h3').textContent=fixture.heading;
 const paras=[...unit.querySelectorAll(':scope > p')];
 fixture.paragraphs.forEach((text,i)=>{if(paras[i])paras[i].innerHTML=text});
 paras.slice(fixture.paragraphs.length).forEach(p=>p.hidden=true);
 if(fixture.question){const check=unit.querySelector('.check-yourself');check.querySelector(':scope > p').innerHTML=fixture.question;check.querySelector('details>p').innerHTML=fixture.answer;}
 const scene=unit.querySelector('.sd-scene');
 if(scene){scene.querySelector('.scene-heading h4').textContent=fixture.scene_heading;scene.querySelector('.scene-phase').textContent=fixture.phase;scene.querySelector('.scene-why').textContent=fixture.narrative;}
}"""
async def fixture(page,kind):await page.evaluate(APPLY_FIXTURE,FIXTURES[kind])
async def fit(page):
 return await page.evaluate("""() => ({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth})""")
async def align(page,selector):
 await page.locator(selector).evaluate("""el=>{const edge=document.querySelector('.reader-tools').getBoundingClientRect().bottom;scrollBy(0,el.getBoundingClientRect().top-edge-14)}""")
async def run():
 report={'phase':args.phase,'screens':[],'journeys':[],'errors':[],'passed':False}
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=args.chrome,headless=True)
  try:
   for kind,folder in [('system-design','system-design-notes'),('dsa','data-structures-algorithms-notes')]:
    if args.product!='all' and args.product!=kind:continue
    out=args.root/'evidence'/kind;out.mkdir(parents=True,exist_ok=True)
    (out/'fixtures.json').write_text(json.dumps(FIXTURES[kind],ensure_ascii=False,indent=2),encoding='utf-8')
    for name,width,height in [('desktop',1440,1000),('phone',390,844),('narrow',320,568)]:
     context=await browser.new_context(viewport={'width':width,'height':height},is_mobile=width<900,has_touch=width<900,offline=True,reduced_motion='reduce')
     page=await context.new_page();page.set_default_timeout(12000)
     page.on('pageerror',lambda e:report['errors'].append(str(e)))
     requests=[];page.on('request',lambda r:requests.append(r.url) if r.url.startswith(('http://','https://')) else None)
     url=(args.root/args.phase/folder/'index.html').as_uri()
     await page.goto(url)
     await page.locator('#resume-link').click()
     await page.locator('#reader:visible').wait_for()
     await fixture(page,kind)
     await page.screenshot(path=str(out/f'{args.phase}-{name}.jpg'),type='jpeg',quality=88)
     entry={'product':kind,'device':name,'initial':await fit(page)}
     assert not entry['initial']['overflow'],entry
     if kind=='system-design':
      scene=page.locator('.sd-scene:visible').first
      if args.verify and width<=650:
       entry['mobileChrome']=await page.evaluate("""() => {const bar=document.querySelector('.topbar'),node=document.querySelector('.sd-scene .scene-node');return {headerHeight:bar.getBoundingClientRect().height,node:node?.getBoundingClientRect().toJSON(),navigationPosition:getComputedStyle(document.querySelector('.chapter-pagination')).position,toolsInHeader:!!bar.querySelector('.reader-tools')};}""")
       assert entry['mobileChrome']['toolsInHeader'] and entry['mobileChrome']['headerHeight']<=64 and entry['mobileChrome']['navigationPosition']=='static',entry
       assert entry['mobileChrome']['node']['top']<height-44,entry
      await align(page,'.sd-scene:visible')
      await page.screenshot(path=str(out/f'{args.phase}-{name}-diagram.jpg'),type='jpeg',quality=88)
      entry['diagram']=await scene.evaluate("""el=>{
       const next=el.querySelector('[data-scene-action="next"]'),play=el.querySelector('[data-scene-action="play"]');
       const box=e=>e.getBoundingClientRect().toJSON();
       const available=e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));};
       return {next:box(next),play:box(play),nextAvailable:available(next),playAvailable:available(play),footer:box(document.querySelector('.chapter-pagination'))};
      }""")
      if args.verify:
       assert entry['diagram']['nextAvailable'] and entry['diagram']['playAvailable'],entry
       await scene.locator('[data-scene-action="next"]').click();await expect(scene).to_have_attribute('data-scene-step','1')
       await scene.locator('[data-scene-action="prev"]').click();await expect(scene).to_have_attribute('data-scene-step','0')
       await scene.locator('.scene-timeline button').last.click()
       last=await scene.get_attribute('data-scene-total')
       await expect(scene).to_have_attribute('data-scene-step',str(int(last)-1))
       await scene.locator('[data-scene-action="reset"]').click();await expect(scene).to_have_attribute('data-scene-step','0')
       await scene.locator('[data-scene-action="play"]').click();await expect(scene).to_have_attribute('data-playing','true')
       await expect(scene).not_to_have_attribute('data-scene-step','0',timeout=5000)
       await scene.locator('[data-scene-action="play"]').click();await expect(scene).to_have_attribute('data-playing','false')
       position=await scene.get_attribute('data-scene-step');await page.wait_for_timeout(300)
       assert await scene.get_attribute('data-scene-step')==position
       await scene.locator('select').select_option(index=1)
       assert int(await scene.get_attribute('data-scene-total'))>1
       await scene.locator('[data-scene-action="reset"]').click()
       if width<=650:
        await page.locator('#menu-button').click()
        await expect(page.locator('.sidebar-top #theme-select')).to_be_visible()
        await page.locator('#theme-select').select_option('dark')
        await expect(page.locator('html')).to_have_attribute('data-theme','dark')
        await page.locator('#sidebar-close').click()
        await page.locator('#menu-button').click()
        await page.locator('#theme-select').select_option('system')
        await page.locator('#sidebar-close').click()
       report['journeys'].append({'product':kind,'device':name,'path':'next, previous, direct step, reset, play, pause, condition change, mobile theme access','passed':True})
     else:
      await page.locator('.check-yourself:visible summary').click()
      await align(page,'.check-yourself:visible')
      await page.screenshot(path=str(out/f'{args.phase}-{name}-reasoning.jpg'),type='jpeg',quality=88)
      entry['reasoning']=await page.evaluate("""() => ({
       question:document.querySelector('.check-yourself').getBoundingClientRect().toJSON(),
       practice:document.querySelector('#reader-practice-button').getBoundingClientRect().toJSON(),
       next:document.querySelector('#next-chapter').getBoundingClientRect().toJSON(),
       navigationPosition:getComputedStyle(document.querySelector('.chapter-pagination')).position,
       sameLesson:!!document.querySelector('.lesson-unit:not([hidden]) #reader-followthrough'),
       actionTops:['#reader-practice-button','#reader-recall-button','#reader-practice>details>summary'].map(s=>document.querySelector(s).getBoundingClientRect().top)
      })""")
      if args.verify:
       assert entry['reasoning']['sameLesson'] and entry['reasoning']['navigationPosition']=='static',entry
       tops=entry['reasoning']['actionTops'];assert max(tops)-min(tops)<4,entry
       await page.locator('#reader-practice-button').click()
       await expect(page.locator('#learning-hub')).to_be_visible()
       await page.goto(url+'#c01-contract');await expect(page.locator('#c01-contract')).to_be_visible()
       await fixture(page,kind)
       report['journeys'].append({'product':kind,'device':name,'path':'reasoning, real lesson practice, return to lesson','passed':True})
     if args.verify:
      first='ch01-course-introduction' if kind=='system-design' else 'c01-contract'
      await page.goto(url+'#'+first)
      await page.locator('#bookmark-button').click()
      await expect(page.locator('#bookmark-button')).to_have_attribute('aria-pressed','true')
      details=page.locator('#reader-note').locator('xpath=ancestor::details')
      if await details.get_attribute('open') is None:await details.locator('summary').click()
      await page.locator('#reader-note').fill('先釐清輸入，再驗證下一步。')
      await expect(page.locator('#reader-note-status')).to_have_text('已保存')
      await page.reload()
      await expect(page.locator('#bookmark-button')).to_have_attribute('aria-pressed','true')
      details=page.locator('#reader-note').locator('xpath=ancestor::details')
      if await details.get_attribute('open') is None:await details.locator('summary').click()
      await expect(page.locator('#reader-note')).to_have_value('先釐清輸入，再驗證下一步。')
      next_hash=await page.locator('#next-chapter').get_attribute('href')
      await page.locator('#next-chapter').click()
      await expect(page.locator(next_hash)).to_be_visible()
      await page.locator('button[data-reading-view="chapter"]').click()
      await expect(page.locator('body')).to_have_attribute('data-reading-view','chapter')
      await page.locator('button[data-reading-view="unit"]').click()
      await expect(page.locator('body')).to_have_attribute('data-reading-view','unit')
      assert not (await fit(page))['overflow']
      assert not requests,requests
      report['journeys'].append({'product':kind,'device':name,'path':'bookmark, note, reload, next unit, chapter view, unit view, offline requests','passed':True})
     report['screens'].append(entry)
     await context.close()
   report['passed']=not report['errors']
  finally:await browser.close()
 (args.root/'evidence'/f'{args.phase}-reader-results{"" if args.product=="all" else "-"+args.product}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({'passed':report['passed'],'screens':len(report['screens']),'journeys':len(report['journeys']),'errors':report['errors']},ensure_ascii=False),flush=True)
asyncio.run(run())
