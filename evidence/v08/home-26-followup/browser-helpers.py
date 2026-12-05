def h26_double_text(p,label):
    result=p.evaluate("""()=>{
      for(const item of window.__h26OriginalStyles||[]){
        for(const [name,value,priority] of item.properties){if(value)item.element.style.setProperty(name,value,priority);else item.element.style.removeProperty(name);}
      }
      const nodes=[document.documentElement,...document.querySelectorAll('html *')].filter(e=>e instanceof HTMLElement);
      const measured=nodes.map((element,index)=>{const c=getComputedStyle(element);return {element,index,font:parseFloat(c.fontSize),line:Number.isFinite(parseFloat(c.lineHeight))?parseFloat(c.lineHeight):null,lineText:c.lineHeight,tag:element.tagName,id:element.id,className:element.className};});
      window.__h26OriginalStyles=measured.map(x=>({element:x.element,properties:['font-size','line-height'].map(n=>[n,x.element.style.getPropertyValue(n),x.element.style.getPropertyPriority(n)])}));
      for(const x of measured){x.element.style.setProperty('font-size',x.font*2+'px','important');if(x.line!==null)x.element.style.setProperty('line-height',x.line*2+'px','important');}
      const records=measured.map(x=>{const c=getComputedStyle(x.element);return {index:x.index,tag:x.tag,id:x.id,className:x.className,originalFont:x.font,actualFont:parseFloat(c.fontSize),originalLine:x.line,originalLineText:x.lineText,actualLine:Number.isFinite(parseFloat(c.lineHeight))?parseFloat(c.lineHeight):null,actualLineText:c.lineHeight};});
      const errors=records.filter(r=>Math.abs(r.actualFont-r.originalFont*2)>0.01||(r.originalLine!==null&&Math.abs(r.actualLine-r.originalLine*2)>0.01));
      return {count:records.length,root:records[0],errors,records,pageScale:visualViewport.scale,documentOverflow:document.documentElement.scrollWidth-innerWidth};
    }""")
    (h26raw/(label+'-fonts.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    assert not result['errors'],result['errors'][:5]
    return {k:v for k,v in result.items() if k not in ['records','errors']}
def h26_scene(p,name):
    if p.locator('.scene-picker>summary').is_visible():
        if not p.locator('.scene-picker').evaluate('(e)=>e.open'):p.locator('.scene-picker>summary').click()
    p.locator('button[data-scene="'+name+'"]:visible').first.click()
