const scale = async(stage)=>{
 if(!two)return;
 const rows=await page.evaluate(()=>{
  const key='__oc25OriginalFontStyles';
  if(!window[key])window[key]=new WeakMap();
  const all=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);
  for(const e of all){
   const old=window[key].get(e);
   if(old){for(const [prop,value,priority] of old){if(value)e.style.setProperty(prop,value,priority);else e.style.removeProperty(prop);}}
   else window[key].set(e,['font-size','line-height'].map(p=>[p,e.style.getPropertyValue(p),e.style.getPropertyPriority(p)]));
  }
  const rows=all.map(e=>{const c=getComputedStyle(e);return{element:e,tag:e.tagName,id:e.id,font:parseFloat(c.fontSize),lineHeight:c.lineHeight,appearance:c.appearance}});
  for(const r of rows){r.element.style.setProperty('font-size',(r.font*2)+'px','important');if(r.lineHeight!=='normal'&&Number.isFinite(parseFloat(r.lineHeight)))r.element.style.setProperty('line-height',(parseFloat(r.lineHeight)*2)+'px','important');}
  return rows.map(({element,...r})=>({...r,actualFont:getComputedStyle(element).fontSize,actualLineHeight:getComputedStyle(element).lineHeight,actualAppearance:getComputedStyle(element).appearance}));
 });
 fs.appendFileSync(path.join(pub,'font-measurements.jsonl'),JSON.stringify({at:new Date().toISOString(),label,stage,rows})+'\n');
 if(rows.some(r=>Math.abs(parseFloat(r.actualFont)-r.font*2)>0.02))throw new Error('Harness font doubling mismatch');
};