def k19scale(page,label):
 samples=page.evaluate(r"""() => {
  const path=e=>{let s=[];for(let x=e;x&&x!==document.documentElement;x=x.parentElement)s.unshift(':nth-child('+([...x.parentElement.children].indexOf(x)+1)+')');return 'html'+(s.length?' > '+s.join(' > '):'')};
  const all=[...document.querySelectorAll('*')].filter(e=>e.getClientRects().length);
  const rows=all.map(e=>{const c=getComputedStyle(e);return{selector:path(e),tag:e.tagName,cls:e.getAttribute('class'),font:parseFloat(c.fontSize),line:c.lineHeight}});
  const css=document.createElement('style');css.textContent='*{transition:none!important;animation:none!important}'+rows.map(x=>x.selector+' {font-size:'+x.font*2+'px !important;'+(x.line==='normal'?'':'line-height:'+parseFloat(x.line)*2+'px !important;')+'}').join('\n');document.head.append(css);
  return rows.map(x=>{const e=document.querySelector(x.selector),c=getComputedStyle(e);return{...x,after:parseFloat(c.fontSize),lineAfter:c.lineHeight}});
 }""")
 (k19raw/(label+'-fonts.json')).write_text(json.dumps(samples,ensure_ascii=False,indent=2))
 numeric=[s for s in samples if s['line']!='normal']
 return {'count':len(samples),'fontExact':sum(abs(s['after']-s['font']*2)<.02 for s in samples),'numericLineCount':len(numeric),'numericLineExact':sum(abs(float(s['lineAfter'].replace('px',''))-float(s['line'].replace('px',''))*2)<.03 for s in numeric)}

def k19capture(version):
 rows=[]
 for w,h,scale in [(390,420,1),(390,420,2),(320,568,1),(320,568,2),(1440,900,1)]:
  k19p.set_viewport_size({'width':w,'height':h});k19p.reload(wait_until='networkidle');k19p.locator('.bn-editor').focus()
  label=f'{version}-{w}x{h}-text{scale}x';fonts=k19scale(k19p,label) if scale==2 else None
  k19p.screenshot(path=str(k19raw/(label+'.png')),animations='disabled')
  measure=k19p.evaluate("""() => ({width:innerWidth,scroll:document.documentElement.scrollWidth,title:document.querySelector('.mobile-current-title')?.textContent||null,button:document.querySelector('.mobile-tabs-trigger')?.getBoundingClientRect().toJSON(),header:document.querySelector('.document-heading')?.getBoundingClientRect().toJSON()})""")
  row={'label':label,'fonts':fonts,'measure':measure,'authoredTitleExact':k19p.locator('.document-title').input_value()==k19title,'authoredMarkerPresent':k19typed in k19p.locator('.bn-editor').inner_text()}
  rows.append(row);(k19raw/('matrix-'+version+'.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=2));print('K19_MATRIX',label,measure,fonts,flush=True)
 return rows
