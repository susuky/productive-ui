# -*- coding: utf-8 -*-
import argparse,asyncio,json,os,sys,tempfile,shutil,re
from pathlib import Path
from datetime import datetime,timezone,timedelta
from aiohttp import web
from playwright.async_api import async_playwright,expect
parser=argparse.ArgumentParser()
parser.add_argument('root',type=Path)
parser.add_argument('phase',choices=['before','current'],nargs='?',default='current')
parser.add_argument('--verify',action='store_true')
parser.add_argument('--chrome',default=shutil.which('google-chrome') or 'C:/Program Files/Google/Chrome/Application/chrome.exe')
args=parser.parse_args()
ROOT=args.root.resolve()
phase=args.phase
verify=args.verify
hub=ROOT/phase/'coursehub'
source_catalog=(ROOT/'before/coursehub/web/index.html').read_text(encoding='utf-8').split('id="course-list"',1)[1].split('</ul>',1)[0]
CATALOG_TITLES=dict(zip(re.findall(r'data-course="([^"]+)"',source_catalog),['動作控制','槓鈴入門','訓練筆記','肌力訓練','動作工作坊','系統設計','運動解剖','活動度練習','基礎營養']))
temporary=tempfile.TemporaryDirectory(prefix='learning-refinement-'+phase+'-')
state=Path(temporary.name)
state.mkdir(parents=True,exist_ok=True)
fixtures=state/'courses';fixtures.mkdir(exist_ok=True)
config={}
for name in ['tobi','seminar','sbd','powerlifting','learning_how_to_learn']:
 folder=fixtures/name;folder.mkdir(exist_ok=True)
 (folder/'index.html').write_text('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>閱讀教材</title><h1>閱讀教材</h1><p>把上次讀到的位置接起來。</p></html>',encoding='utf-8')
 config[name]=str(folder)
(fixtures/'seminar/japanese_bench_course.html').write_text((fixtures/'seminar/index.html').read_text(encoding='utf-8'),encoding='utf-8')
config['learn_cs']=str(ROOT/phase)
configfile=state/'courses.json';configfile.write_text(json.dumps(config),encoding='utf-8')
os.environ['COURSE_HUB_HOME']=str(hub)
os.environ['COURSE_HUB_COURSES']=str(configfile)
os.environ['COURSE_PUBLIC_URL']='https://courses.example.test'
sys.path.insert(0,str(hub/'src'))
from course_hub import course_server as server, course_agent as agent, course_learning as learning,course_learning_engine as engine
agent.PRIVATE=state/'private'
server.ORDER_FILE=state/'order.json'
now=datetime.now(timezone.utc)
for i,item in enumerate([
 {'page':'/tobi/','title':'讓動作穩定的三個支點','course':'tobi','position':.38,'completed':False},
 {'page':'/sbd-reading-notes/','title':'整理今天的訓練觀察','course':'sbd','position':1,'completed':True},
 {'page':'/learn-cs/system-design-notes/#chapter-01','title':'從檔案上傳到結果保存：追蹤可恢復的背景處理流程','course':'learn_cs','position':.62,'completed':False}
]):
 learning.save_progress(agent.PRIVATE,item,now=now-timedelta(minutes=3-i))
if not (state/'seeded').exists():
 engine.save_project(agent.PRIVATE,{'title':'設計可恢復的檔案處理流程','outcome':'說明上傳、排程、工作者與結果查詢之間的關係。','criterion':'能按順序說明四個角色的工作。','transferTask':'處理失敗時，說明從哪一個狀態繼續。','page':'/learn-cs/system-design-notes/#chapter-01','course':'learn_cs','estimatedMinutes':5})
 (state/'seeded').write_text('created',encoding='utf-8')
async def run():
 out=ROOT/'evidence'/'coursehub';out.mkdir(parents=True,exist_ok=True)
 runner=web.AppRunner(server.create_app());await runner.setup()
 site=web.TCPSite(runner,'127.0.0.1',0);await site.start()
 base='http://127.0.0.1:'+str(site._server.sockets[0].getsockname()[1])
 result={'phase':phase,'screens':[],'journeys':[],'errors':[]}
 try:
  async with async_playwright() as p:
   browser=await p.chromium.launch(executable_path=args.chrome,headless=True)
   for name,width,height in [('desktop',1440,1000),('phone',390,844),('narrow',320,568)]:
    server.ORDER_FILE.unlink(missing_ok=True)
    ctx=await browser.new_context(viewport={'width':width,'height':height},is_mobile=width<900,has_touch=width<900)
    page=await ctx.new_page();page.on('pageerror',lambda e:result['errors'].append(str(e)))
    learning.save_progress(agent.PRIVATE,{'page':'/learn-cs/system-design-notes/#chapter-01','title':'從檔案上傳到結果保存：追蹤可恢復的背景處理流程','course':'learn_cs','position':.62,'completed':False})
    await page.goto(base+'/',wait_until='networkidle')
    await page.locator('.engine-home-title').wait_for()
    await page.evaluate("""names => {
      for(const [id,title] of Object.entries(names)){const e=document.querySelector('#course-list>li[data-course="'+id+'"] .course-title');if(e)e.textContent=title;}
    }""",CATALOG_TITLES)
    assert await page.locator('#course-list>li').first.get_attribute('data-course')=='tobi'
    await page.screenshot(path=str(out/f'{phase}-{name}.jpg'),type='jpeg',quality=88)
    result['screens'].append({'device':name,**await page.evaluate("""() => ({
      overflow:document.documentElement.scrollWidth>innerWidth,
      title:document.querySelector('.learning-home-resume strong')?.getBoundingClientRect().toJSON(),
      titleCSS:document.querySelector('.learning-home-resume strong')?{whiteSpace:getComputedStyle(document.querySelector('.learning-home-resume strong')).whiteSpace,textOverflow:getComputedStyle(document.querySelector('.learning-home-resume strong')).textOverflow}:null,
      firstCourse:document.querySelector('#course-list .course')?.getBoundingClientRect().toJSON(),
      html:innerWidth===390?document.querySelector('#learning-home').outerHTML:''
    })""")})
    if verify and width<=650:
     first=await page.locator('#course-list .course').first.bounding_box()
     assert first['y']+first['height']<=height-8,first
     more=page.locator('.category-scroll')
     overflow=await page.locator('.hub-categories').evaluate('e=>e.scrollWidth>e.clientWidth+2')
     if overflow:
      await expect(more).to_be_visible()
      await more.click()
     else:await expect(more).not_to_be_visible()
     last=page.locator('[data-category-filter="learning"]')
     visible=await last.evaluate("""e=>{const r=e.getBoundingClientRect(),n=e.parentElement.getBoundingClientRect();return r.left>=n.left&&r.right<=n.right&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}""")
     assert visible
     await page.locator('[data-category-filter="all"]').focus()
     for _ in range(4):await page.keyboard.press('Tab')
     await expect(last).to_be_focused()
     await page.keyboard.press('Enter')
     assert await page.locator('#course-list>li:visible').count()==1
     await page.locator('[data-category-filter="all"]').click()
     await page.locator('.catalog-search-toggle').click()
     await expect(page.locator('#course-search')).to_be_focused()
     await page.locator('#course-search').fill('test')
     await page.keyboard.press('Escape')
     await expect(page.locator('.catalog-search-toggle')).to_be_focused()
     await expect(page.locator('#course-search')).to_have_value('')
     result['journeys'].append({'device':name,'path':'complete first course visible, category scroll control, keyboard last category, filter, expand search, Escape close and focus return','passed':True})
    if verify:
     data=await page.evaluate("""() => {
       const title=document.querySelector('.learning-continue h2');
       return {text:title.textContent,unclipped:title.scrollWidth<=title.clientWidth,
        progress:Number(document.querySelector('.learning-continue progress').value),
        visited:document.querySelectorAll('#course-list>li.has-reading').length,
        directory:document.querySelector('[data-course="learn_cs"] .course-directory').getAttribute('href')};
     }""")
     assert data['text']=='從檔案上傳到結果保存：追蹤可恢復的背景處理流程' and data['unclipped'],data
     assert data['progress']==.62 and data['visited']==3 and data['directory']=='/learn-cs/',data
     await page.locator('[data-category-filter="computer"]').click()
     assert await page.locator('#course-list>li:visible').count()==1
     await page.locator('[data-category-filter="all"]').click()
     await page.locator('[data-course="learn_cs"] a.course').click()
     await page.locator('#reader:visible').wait_for()
     assert '/system-design-notes/' in page.url and '#chapter-01' in page.url,page.url
     await page.goto(base+'/',wait_until='networkidle')
     await page.locator('.learning-continue').wait_for()
     headers={'Origin':base,'X-Course-Agent':'1','Content-Type':'application/json'}
     response=await ctx.request.post(base+'/api/learning/progress',headers=headers,data=json.dumps({'page':'/learn-cs/system-design-notes/#chapter-01','title':'從檔案上傳到結果保存：追蹤可恢復的背景處理流程','course':'learn_cs','position':.74}))
     assert response.ok,await response.text()
     await page.evaluate('CourseLearning.refresh()')
     await expect(page.locator('.learning-continue progress')).to_have_attribute('value','0.74')
     result['journeys'].append({'device':name,'path':'full source title, stored reading position, category, resume real chapter, return, refresh real progress','passed':True})
     if name=='desktop':
      original=await page.locator('#course-list>li').evaluate_all('(es)=>es.map(e=>e.dataset.course)')
      await page.locator('#sort-toggle').click()
      await page.locator('#sort-dialog-list [data-move-dir="1"]').first.click()
      await page.locator('#sort-save').click()
      await expect(page.locator('#sort-dialog')).not_to_be_visible()
      await page.reload()
      changed=await page.locator('#course-list>li').evaluate_all('(es)=>es.map(e=>e.dataset.course)')
      assert changed[:2]==original[:2][::-1],(original,changed)
      await page.locator('#sort-toggle').click();await page.keyboard.press('Escape')
      await expect(page.locator('#sort-toggle')).to_be_focused()
      result['journeys'].append({'device':name,'path':'reorder, persist after reload, cancel with Escape, focus return','passed':True})
     if name=='phone':
      await page.locator('.catalog-search-toggle').click()
      await page.locator('#course-search').fill('遞迴')
      button=page.locator('.course-search>.library-home-search')
      await expect(button).to_be_visible()
      row=await button.evaluate('(e)=>({button:e.getBoundingClientRect().toJSON(),input:document.querySelector("#course-search").getBoundingClientRect().toJSON()})')
      assert abs(row['button']['y']-row['input']['y'])<=5,row
      await button.click()
      await page.locator('.library-result-title').first.wait_for(timeout=25000)
      link=page.locator('.library-result-title[href*="data-structures-algorithms-notes"]').first
      await link.click()
      await page.locator('#reader:visible').wait_for()
      result['journeys'].append({'device':name,'path':'full-text search in the same input row, real DSA result, open reader','passed':True})
    await ctx.close()
   await browser.close()
 finally:await runner.cleanup()
 result['passed']=not result['errors']
 (out/f'{phase}-inspection.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({'phase':phase,'passed':result['passed'],'screens':len(result['screens']),'journeys':len(result['journeys']),'errors':result['errors']},ensure_ascii=False),flush=True)
 temporary.cleanup()
asyncio.run(run())
