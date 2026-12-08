from pathlib import Path
import json,sys
sys.path.insert(0,'/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-offline-226')
from native_support_qualified import *
out=Path('/home/nvidia/ping/productive-ui/evidence/v08/kanso-search-layout-229')
out.mkdir(parents=True,exist_ok=True)
run=Run('candidate','layout-observe-1',24632)
try:
    base=run.start('layout')
    context,page,profile=run.browser('layout')
    import_workspace(run,page,base,FIXTURE,'layout')
    open_note(page,RIVER)
    page.evaluate('() => document.fonts.ready')
    observed=page.evaluate("""() => {
      const bounds=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};
      const style=e=>{const s=getComputedStyle(e);return {margin:s.margin,padding:s.padding,lineHeight:s.lineHeight,minHeight:s.minHeight,fontSize:s.fontSize,gap:s.gap}};
      const editor=document.querySelector('.bn-editor');
      return {url:location.href,viewport:{width:innerWidth,height:innerHeight},editorText:editor?.innerText,blocks:[...editor.querySelectorAll('.bn-block-outer')].map(e=>({id:e.dataset.id,text:e.innerText,rect:bounds(e),style:style(e),paragraphs:[...e.querySelectorAll('p')].map(p=>({text:p.innerText,html:p.innerHTML,rect:bounds(p),style:style(p)})),content:[...e.querySelectorAll('.bn-block-content')].map(p=>({type:p.dataset.contentType,text:p.innerText,html:p.innerHTML,rect:bounds(p),style:style(p)}))}))};
    }""")
    observed['entry']=run.entry
    (out/'native-dom-before.json').write_text(json.dumps(observed,ensure_ascii=False,indent=2))
    page.screenshot(path=str(out/'native-layout-before.png'),full_page=False)
    run.report['complete']=True
finally:
    run.close()
print('LAYOUT229_OBSERVED',run.report['complete'],flush=True)
