record('measurement_correction',{'detail':'Atlas all five 2x samples passed. Kanso canvas replaced some captured DOM nodes after enlargement, producing empty computed values from detached references. Original raw samples and captures preserved. Changed test harness to stylesheet rules keyed by complete DOM paths, then resampled current elements after settling. The first stdin request for this harness exceeded tool input length; saved this owned script and executed it.'})
k.goto(kboard);k.wait_for_timeout(600)
def double_text_css(page,name):
 page.add_style_tag(content='*,*::before,*::after {transition:none !important;animation:none !important;}')
 page.wait_for_timeout(150)
 data=page.evaluate(r"""() => {
  const path=e=>{let p=[];while(e&&e.nodeType===1){let name=CSS.escape(e.localName);if(e.parentElement){const same=[...e.parentElement.children].filter(x=>x.localName===e.localName);name+=':nth-of-type('+(same.indexOf(e)+1)+')';}p.unshift(name);e=e.parentElement;}return p.join(' > ')};
  const before=[...document.querySelectorAll('*')].filter(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return e===document.documentElement||(r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none')}).map((e,i)=>{let s=getComputedStyle(e);return {index:i,path:path(e),tag:e.tagName,text:(e.textContent||'').slice(0,100),fontSize:s.fontSize,lineHeight:s.lineHeight}});
  const st=document.createElement('style');st.id='daily-font-double';st.textContent=before.map(b=>b.path+'{font-size:'+parseFloat(b.fontSize)*2+'px !important;'+(/^[\d.]+px$/.test(b.lineHeight)?'line-height:'+parseFloat(b.lineHeight)*2+'px !important;':'')+'}').join('\n');document.head.append(st);return {before};
 }""")
 page.wait_for_timeout(250)
 data['after']=page.evaluate("""before=>before.map(b=>{const e=document.querySelector(b.path);if(!e)return {index:b.index,missing:true};let s=getComputedStyle(e);return {index:b.index,fontSize:s.fontSize,lineHeight:s.lineHeight}})""",data['before'])
 data['at']=stamp();data['viewport']=page.viewport_size;data['method']='Absolute px rules applied using complete DOM paths after all baseline samples captured; transitions stopped; 250 ms settled; samples resolve current DOM.'
 (E/(name+'-font-samples.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 quietsnap(page,name+'-2x')
 return data
def matrix_css(page,prefix):
 reports=[]
 for w,h in [(1440,900),(1024,768),(390,640),(320,568),(390,420)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(450);page.evaluate("() => {window.scrollTo(0,0);for(const e of document.querySelectorAll('*'))if(e.scrollTop>0)e.scrollTop=0;}");page.wait_for_timeout(100)
  name=prefix+'-'+str(w)+'x'+str(h);quietsnap(page,name+'-normal');data=double_text_css(page,name)
  bad=[]
  for b,z in zip(data['before'],data['after']):
   if z.get('missing') or not z.get('fontSize','').endswith('px'):bad.append({'index':b['index'],'reason':'missing-current-node','path':b['path']});continue
   if abs(float(z['fontSize'][:-2])-float(b['fontSize'][:-2])*2)>.06:bad.append({'index':b['index'],'property':'fontSize','before':b['fontSize'],'after':z['fontSize']})
   if b['lineHeight'].endswith('px') and abs(float(z['lineHeight'][:-2])-float(b['lineHeight'][:-2])*2)>.06:bad.append({'index':b['index'],'property':'lineHeight','before':b['lineHeight'],'after':z['lineHeight']})
  dimensions=page.evaluate('()=>({innerWidth,innerHeight,docWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,rootFont:getComputedStyle(document.documentElement).fontSize,rootLine:getComputedStyle(document.documentElement).lineHeight})')
  reports.append({'name':name,'samples':len(data['before']),'mismatches':bad,'dimensions':dimensions})
  page.locator('#daily-font-double').evaluate('e=>e.remove()');page.wait_for_timeout(250)
 (E/(prefix+'-matrix-report.json')).write_text(json.dumps(reports,ensure_ascii=False,indent=2));print(json.dumps({'matrix':prefix,'reports':reports},ensure_ascii=False),flush=True)
matrix_css(k,'kanso-board-stable')
k.set_viewport_size({'width':1440,'height':900});k.goto(knote);k.wait_for_timeout(700)
matrix_css(k,'kanso-note-stable')
print('STABLE_MATRIX_DONE')
