def double(p,name):
 p.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
 for round_number in range(4):
  data=p.evaluate(r"""() => {
   const path=e=>{let out=[];while(e&&e.nodeType===1){let n=CSS.escape(e.localName);if(e.parentElement){const same=[...e.parentElement.children].filter(x=>x.localName===e.localName);n+=':nth-of-type('+(same.indexOf(e)+1)+')'}out.unshift(n);e=e.parentElement}return out.join(' > ')};
   const els=[...document.querySelectorAll('*')].filter(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return e===document.documentElement||(r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none')});
   let st=document.querySelector('#isolated-font-double');if(!st){st=document.createElement('style');st.id='isolated-font-double';document.head.append(st)}st.sheet.disabled=true;
   const before=els.map((e,i)=>{let s=getComputedStyle(e);return {index:i,path:path(e),tag:e.tagName,cls:String(e.className),fontSize:s.fontSize,lineHeight:s.lineHeight,text:(e.textContent||'').slice(0,80)}});
   st.textContent=before.map(b=>b.path+'{font-size:'+parseFloat(b.fontSize)*2+'px!important;'+(/^[\d.]+px$/.test(b.lineHeight)?'line-height:'+parseFloat(b.lineHeight)*2+'px!important;':'')+'}').join('\n');st.sheet.disabled=false;return {before}
  }""")
  p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
  data['after']=p.evaluate("before=>before.map(b=>{const e=document.querySelector(b.path);if(!e)return {index:b.index,missing:true};let s=getComputedStyle(e);return {index:b.index,fontSize:s.fontSize,lineHeight:s.lineHeight}})",data['before'])
  bad=[]
  for b,a in zip(data['before'],data['after']):
   if a.get('missing'):bad.append({'index':b['index'],'reason':'node replaced'});continue
   for key in ['fontSize','lineHeight']:
    if b[key].endswith('px') and (not a[key].endswith('px') or abs(float(a[key][:-2])-float(b[key][:-2])*2)>.06):bad.append({'index':b['index'],'property':key,'before':b[key],'after':a[key]})
  data.update({'at':stamp(),'round':round_number,'mismatches':bad,'method':'Snapshot all currently rendered elements and HTML root before absolute px x2 in test-only stylesheet; transitions disabled; two animation frames. Re-query current paths after responsive node replacement.'})
  (E/(name+'-round'+str(round_number)+'-font-samples.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
  if not bad and round_number>0:break
 assert not bad
 snap(p,name+'-2x');return len(data['before'])
