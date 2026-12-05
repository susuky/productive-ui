def final_font_matrix(page,prefix):
 reports=[]
 for width,height in [(1440,900),(1024,768),(390,640),(320,568),(390,420)]:
  page.set_viewport_size({'width':width,'height':height})
  page.goto(kboard)
  page.locator('canvas.static').wait_for(state='visible')
  page.get_by_role('button',name='顯示全部內容',exact=True).click()
  name=prefix+'-'+str(width)+'x'+str(height)
  page.evaluate("""() => { const s=document.createElement('style');s.id='daily-stop-motion-final';s.textContent='*,*::before,*::after{transition:none!important;animation:none!important}';document.head.append(s); }""")
  quietsnap(page,name+'-normal')
  rounds=[]
  for round_number in range(4):
   data=page.evaluate(r"""() => {
    const path=e=>{let p=[];while(e&&e.nodeType===1){let name=CSS.escape(e.localName);if(e.parentElement){const same=[...e.parentElement.children].filter(x=>x.localName===e.localName);name+=':nth-of-type('+(same.indexOf(e)+1)+')';}p.unshift(name);e=e.parentElement;}return p.join(' > ')};
    const els=[...document.querySelectorAll('*')].filter(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return e===document.documentElement||(r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none')});
    let st=document.querySelector('#daily-font-double');
    if(!st){st=document.createElement('style');st.id='daily-font-double';document.head.append(st)}
    st.sheet.disabled=true;
    const before=els.map((e,i)=>{let s=getComputedStyle(e);return {index:i,path:path(e),tag:e.tagName,text:(e.textContent||'').slice(0,100),fontSize:s.fontSize,lineHeight:s.lineHeight}});
    st.textContent=before.map(b=>b.path+'{font-size:'+parseFloat(b.fontSize)*2+'px !important;'+(/^[\d.]+px$/.test(b.lineHeight)?'line-height:'+parseFloat(b.lineHeight)*2+'px !important;':'')+'}').join('\n');st.sheet.disabled=false;
    return {before};
   }""")
   page.evaluate('() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
   data['after']=page.evaluate("""before=>before.map(b=>{const e=document.querySelector(b.path);if(!e)return {index:b.index,missing:true};const s=getComputedStyle(e);return {index:b.index,fontSize:s.fontSize,lineHeight:s.lineHeight}})""",data['before'])
   bad=[]
   for b,z in zip(data['before'],data['after']):
    if z.get('missing'):bad.append({'index':b['index'],'reason':'missing'});continue
    for prop in ['fontSize','lineHeight']:
     if b[prop].endswith('px') and abs(float(z[prop][:-2])-float(b[prop][:-2])*2)>.06:bad.append({'index':b['index'],'property':prop,'before':b[prop],'after':z[prop]})
   data.update({'at':stamp(),'round':round_number,'method':'Every currently rendered DOM element plus HTML root; disable test-only double stylesheet synchronously; snapshot all baseline computed fontSize and numeric lineHeight before applying absolute px x2; transitions disabled; two animation frames settle. Re-sample replacement nodes when needed.','mismatches':bad})
   (E/(name+'-round'+str(round_number)+'-font-samples.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
   rounds.append({'samples':len(data['before']),'mismatches':len(bad)})
   if not bad and round_number>0:break
  quietsnap(page,name+'-2x')
  report={'viewport':[width,height],'rounds':rounds,'mismatches':bad}
  reports.append(report)
  print('BOARD_FONT_RESULT',report)
  page.locator('#daily-font-double').evaluate('e=>e.remove()')
 (E/(prefix+'-font-report.json')).write_text(json.dumps(reports,ensure_ascii=False,indent=2))
 return reports
kanso_board_final_reports=final_font_matrix(k4,'kanso20-board-final')
