original_records=[r['value'] for r in original if r['type']=='record']
session=next(r for r in original_records if r['kind']=='sessions')
sid=session['id']
note_key=next(k for k in ['note','notes'] if k in session['data'])
original_note=session['data'][note_key]
title=session['data']['name']
matrix=[]
def safe_eval(expression):
 return page.evaluate('()=>JSON.parse(JSON.stringify('+expression+'))')
def home_case(width,height,double):
 name=str(width)+'x'+str(height)+'-'+('2x' if double else 'normal')
 page.evaluate('coldResetText()')
 page.set_viewport_size({'width':width,'height':height})
 page.get_by_role('link',name='今日',exact=True).filter(visible=True).first.click()
 page.locator('.today-workout.is-recorded').wait_for()
 page.evaluate('window.scrollTo(0,0);document.querySelector(".main-content")?.scrollTo(0,0)')
 page.wait_for_timeout(120)
 r={'case':name,'variant':label}
 if double:r['scale']=safe_eval('coldScaleText()')
 page.evaluate('window.scrollTo(0,0);document.querySelector(".main-content")?.scrollTo(0,0)')
 r['layout']=safe_eval('coldMeasure()')
 r['hero']=page.locator('.today-workout').bounding_box()
 r['titleOccurrences']=page.locator('main').inner_text().count(title)
 r['timeline']=page.locator('.today-timeline>a').evaluate_all('(es)=>es.map(e=>({text:e.innerText,href:e.getAttribute("href"),dateTime:e.querySelector("time")?.dateTime}))')
 r['actions']=page.locator('.today-workout button').evaluate_all('(es)=>es.map(e=>{let r=e.getBoundingClientRect();return{text:e.innerText,label:e.getAttribute("aria-label"),x:r.x,y:r.y,w:r.width,h:r.height}})')
 r['nextActionCount']=page.get_by_role('button',name='新增訓練',exact=True).count()
 r['scrollWidth']=page.evaluate('document.documentElement.scrollWidth')
 (OUT/(label+'-'+name+'-home.json')).write_text(json.dumps(r,ensure_ascii=False,indent=2,allow_nan=False))
 if (width,height,double) in [(1440,960,False),(390,844,False),(320,568,True),(390,480,True)]:shot(label+'-'+name+'-home.png')
 matrix.append(r)
 emit({'homeCase':name,'variant':label,'hero':r['hero'],'titleOccurrences':r['titleOccurrences'],'nextActionCount':r['nextActionCount'],'actions':r['actions'],'fontFailures':len(r.get('scale',{}).get('failures',[])),'horizontalText':len(r['layout']['horizontalTextIssues'])})
 page.evaluate('coldResetText()')
for w,h in [(1440,960),(390,844),(320,568),(390,480)]:
 for doubled in [False,True]:home_case(w,h,doubled)
(OUT/(label+'-home-matrix.json')).write_text(json.dumps(matrix,ensure_ascii=False,indent=2,allow_nan=False))
