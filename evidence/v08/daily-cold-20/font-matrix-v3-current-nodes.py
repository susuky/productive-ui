k.set_viewport_size({'width':1024,'height':768});k.goto(kboard);k.wait_for_timeout(700)
name='kanso-board-exact-1024x768'
quietsnap(k,name+'-normal')
first=double_text_css(k,name+'-round0')
rounds=[first]
for round_number in range(1,4):
 data=k.evaluate(r"""() => {
 const path=e=>{let p=[];while(e&&e.nodeType===1){let name=CSS.escape(e.localName);if(e.parentElement){const same=[...e.parentElement.children].filter(x=>x.localName===e.localName);name+=':nth-of-type('+(same.indexOf(e)+1)+')';}p.unshift(name);e=e.parentElement;}return p.join(' > ')};
 const els=[...document.querySelectorAll('*')].filter(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return e===document.documentElement||(r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none')});
 const st=document.querySelector('#daily-font-double');
 st.sheet.disabled=true;
 const before=els.map((e,i)=>{let s=getComputedStyle(e);return {index:i,path:path(e),tag:e.tagName,text:(e.textContent||'').slice(0,100),fontSize:s.fontSize,lineHeight:s.lineHeight}});
 st.textContent=before.map(b=>b.path+'{font-size:'+parseFloat(b.fontSize)*2+'px !important;'+(/^[\d.]+px$/.test(b.lineHeight)?'line-height:'+parseFloat(b.lineHeight)*2+'px !important;':'')+'}').join('\n');st.sheet.disabled=false;
 return {before};
 }""")
 k.wait_for_timeout(350)
 data['after']=k.evaluate("""before=>before.map(b=>{const e=document.querySelector(b.path);if(!e)return {index:b.index,missing:true};const s=getComputedStyle(e);return {index:b.index,fontSize:s.fontSize,lineHeight:s.lineHeight}})""",data['before'])
 data['round']=round_number;data['at']=stamp()
 data['method']='For current visible replacement nodes, disabled only test enlargement CSS synchronously, sampled original absolute computed fonts/line-heights for all nodes before reapplying 2x rules, then settled 350ms. No asynchronous pause at 1x and no application state writes.'
 (E/(name+'-round'+str(round_number)+'-font-samples.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 rounds.append(data)
bad=[]
for b,z in zip(rounds[-1]['before'],rounds[-1]['after']):
 if z.get('missing'):bad.append({'index':b['index'],'reason':'missing'});continue
 for prop in ['fontSize','lineHeight']:
  if b[prop].endswith('px') and abs(float(z[prop][:-2])-float(b[prop][:-2])*2)>.06:bad.append({'index':b['index'],'property':prop,'before':b[prop],'after':z[prop]})
quietsnap(k,name+'-2x')
(E/(name+'-final-report.json')).write_text(json.dumps({'at':stamp(),'samples':len(rounds[-1]['before']),'mismatches':bad,'rounds':[len(d['before']) for d in rounds]},indent=2))
print('exact_1024_result',{'samples':len(rounds[-1]['before']),'mismatches':bad,'rounds':[len(d['before']) for d in rounds]})
k.locator('#daily-font-double').evaluate('e=>e.remove()')
