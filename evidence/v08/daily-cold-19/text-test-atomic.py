def text2atomic(page,name):
 snap(page,name+'-normal')
 result=page.evaluate("""() => {
 const elements=[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return (e===document.documentElement||r.width>0&&r.height>0)&&s.visibility!=='hidden'&&s.display!=='none'});
 const before=elements.map((e,i)=>{
  const s=getComputedStyle(e);let h=parseFloat(s.lineHeight),method='computed-px';
  if(!Number.isFinite(h)){
   const probe=document.createElement('span');
   Object.assign(probe.style,{position:'absolute',visibility:'hidden',display:'block',whiteSpace:'pre',fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,fontStyle:s.fontStyle,lineHeight:'normal',padding:'0',margin:'0',border:'0'});
   probe.textContent='M\\nM';document.body.append(probe);h=probe.getBoundingClientRect().height/2;probe.remove();method='measured-normal-two-lines';
  }
  return {id:i,tag:e.tagName,fontSize:parseFloat(s.fontSize),computedLineHeight:s.lineHeight,numericLineHeight:h,lineHeightMethod:method,text:(e.textContent||'').slice(0,90),rect:JSON.parse(JSON.stringify(e.getBoundingClientRect()))};
 });
 window.__daily19TextElements=elements;
 for(let i=0;i<elements.length;i++){const e=elements[i],x=before[i];e.style.setProperty('font-size',(x.fontSize*2)+'px','important');e.style.setProperty('line-height',(x.numericLineHeight*2)+'px','important')}
 const after=elements.map((e,i)=>({id:i,tag:e.tagName,fontSize:parseFloat(getComputedStyle(e).fontSize),lineHeight:parseFloat(getComputedStyle(e).lineHeight),connected:e.isConnected}));
 return {before,after};
 }""")
 before,after=result['before'],result['after']
 (OUT/(name+'-text-before.json')).write_text(json.dumps(before,ensure_ascii=False,indent=2))
 (OUT/(name+'-text-after.json')).write_text(json.dumps(after,ensure_ascii=False,indent=2))
 checks=[abs(x['fontSize']*2-y['fontSize'])<.02 and abs(x['numericLineHeight']*2-y['lineHeight'])<.02 for x,y in zip(before,after)]
 record({'event':'text2_applied','name':name,'method':'all before samples captured, then all styles applied synchronously using retained element references','elements':len(before),'root_before':before[0],'root_after':after[0],'every_sample_doubled':all(checks)})
 emit({'text2':name,'elements':len(before),'root_before':before[0]['fontSize'],'root_after':after[0]['fontSize'],'every_sample_doubled':all(checks)})
 page.wait_for_timeout(250)
 stable=page.evaluate("""()=>window.__daily19TextElements.map((e,i)=>({id:i,connected:e.isConnected,fontSize:e.isConnected?parseFloat(getComputedStyle(e).fontSize):null,lineHeight:e.isConnected?parseFloat(getComputedStyle(e).lineHeight):null}))""")
 (OUT/(name+'-text-settled.json')).write_text(json.dumps(stable,ensure_ascii=False,indent=2))
 snap(page,name)
