from pathlib import Path
import json
helpers=base/'skills/productive-ui/scripts'
text_source=(helpers/'text-enlargement.mjs').read_text().replace('export ', '')
meter_source=(helpers/'measure-workspace.mjs').read_text().replace('export ', '')
errors=[]
page.on('pageerror',lambda error: errors.append(str(error)))
exec((base/'.artifacts/atlas-refinement-34/native-evidence.py').read_text(),globals())
def install():
    for name,source in [('enlargeText',text_source),('measureWorkspace',meter_source)]:
        if not page.evaluate(f"typeof {name} === 'function'"): page.add_script_tag(content=source)
def measure():
    install()
    return page.evaluate("""() => {
      const box=e=>e?.getBoundingClientRect().toJSON();
      const textBox=e=>{if(!e)return null; const range=document.createRange();range.selectNodeContents(e);return {rect:range.getBoundingClientRect().toJSON(),rects:[...range.getClientRects()].map(r=>r.toJSON())}};
      return {viewport:{width:innerWidth,height:innerHeight},scrollY,scrollWidth:document.documentElement.scrollWidth,usableTop:document.querySelector('.topbar')?.getBoundingClientRect().bottom,usableBottom:document.querySelector('.mobile-nav')?.getClientRects().length?document.querySelector('.mobile-nav').getBoundingClientRect().top:innerHeight,summary:box(document.querySelector('.nutrition-stat-grid')),nutrients:[...document.querySelectorAll('.nutrition-stat')].map(e=>{const label=e.firstElementChild,value=e.querySelector('strong'),unit=value?.querySelector('small');const range=document.createRange();range.selectNodeContents(value.firstChild);return {label:label.textContent,value:value.firstChild.textContent.trim(),unit:unit.textContent,card:box(e),labelBox:textBox(label),valueBox:range.getBoundingClientRect().toJSON(),unitBox:textBox(unit),fontSize:getComputedStyle(value).fontSize,lineHeight:getComputedStyle(value).lineHeight}}),meal:box(document.querySelector('.nutrition-diary-row')),mealTitle:box(document.querySelector('.nutrition-diary-row strong')),mealMeter:(()=>{try{return document.querySelector('.nutrition-diary-row')?measureWorkspace({workspace:'.nutrition-diary-row'}):null}catch(error){return {error:error.message}}})()};
    }""")
def capture(stem,full=False):
    page.evaluate('document.fonts.ready')
    page.mouse.move(1,1)
    snap(stem,full=full)
    result=measure();record(stem+'-measurements',result);return result
