def text2exact(page,name):
 snap(page,name+'-normal')
 samples=page.evaluate("""() => {
 const elements=[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return (e===document.documentElement||r.width>0&&r.height>0)&&s.visibility!=='hidden'&&s.display!=='none'});
 return elements.map((e,i)=>{
  const s=getComputedStyle(e);let h=parseFloat(s.lineHeight),method='computed-px';
  if(!Number.isFinite(h)){
   const probe=document.createElement('span');
   Object.assign(probe.style,{position:'absolute',visibility:'hidden',display:'block',whiteSpace:'pre',fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,fontStyle:s.fontStyle,lineHeight:'normal',padding:'0',margin:'0',border:'0'});
   probe.textContent='M\\nM';document.body.append(probe);h=probe.getBoundingClientRect().height/2;probe.remove();method='measured-normal-two-lines';
  }
  e.dataset.cold19Exact=String(i);
  return {id:i,tag:e.tagName,fontSize:parseFloat(s.fontSize),computedLineHeight:s.lineHeight,numericLineHeight:h,lineHeightMethod:method,text:(e.textContent||'').slice(0,90),rect:JSON.parse(JSON.stringify(e.getBoundingClientRect()))};
 });
 }""")
 (OUT/(name+'-text-before.json')).write_text(json.dumps(samples,ensure_ascii=False,indent=2))
 page.evaluate("""xs=>{for(const x of xs){const e=document.querySelector('[data-cold19-exact="'+x.id+'"]');e.style.setProperty('font-size',(x.fontSize*2)+'px','important');e.style.setProperty('line-height',(x.numericLineHeight*2)+'px','important')}}""",samples)
 after=page.evaluate("""()=>[...document.querySelectorAll('[data-cold19-exact]')].map(e=>({id:Number(e.dataset.cold19Exact),tag:e.tagName,fontSize:parseFloat(getComputedStyle(e).fontSize),lineHeight:parseFloat(getComputedStyle(e).lineHeight)}))""")
 (OUT/(name+'-text-after.json')).write_text(json.dumps(after,ensure_ascii=False,indent=2))
 checks=[abs(x['fontSize']*2-y['fontSize'])<.02 and abs(x['numericLineHeight']*2-y['lineHeight'])<.02 for x,y in zip(samples,after)]
 record({'event':'text2_applied','name':name,'elements':len(samples),'root_before':samples[0],'root_after':after[0],'every_sample_doubled':all(checks)})
 emit({'text2':name,'elements':len(samples),'root_before':samples[0]['fontSize'],'root_after':after[0]['fontSize'],'every_sample_doubled':all(checks)})
 page.wait_for_timeout(200);snap(page,name)
