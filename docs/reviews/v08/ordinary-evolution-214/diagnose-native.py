for e in map(json.loads,(EV/'events.jsonl').read_text().splitlines()):
 if e.get('product')=='morrow' and e.get('stage')=='phrase-undo':print('MORROW_UNDO',e)
p=pages_after['frame'];close_overlays(p);print('FRAMECOLLAPSE',p.locator('summary').evaluate_all('(es)=>es.map(e=>({text:e.innerText,open:e.parentElement.open}))'))
p=pages_after['morrow'];close_overlays(p);f=p.locator('#notes')
p.evaluate("()=>{window.__changes214=[];window.__observer214=new MutationObserver(ms=>window.__changes214.push(...ms.map(m=>({type:m.type,id:m.target.id||m.target.parentElement?.id,tag:m.target.tagName,name:m.attributeName}))));window.__observer214.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true})}")
f.click();p.keyboard.press('Control+End');p.keyboard.type(' Causal probe214.',delay=50);p.keyboard.press('Control+z')
print('MORROW_OBSERVER',p.evaluate('()=>{window.__observer214.disconnect();return window.__changes214}'))
p.keyboard.press('Control+Shift+z');p.locator('#save').click()
probe=(ART/'after'/'keyboard-native-control.html');probe.write_text('<!doctype html><meta charset="utf-8"><label>Notes<textarea id="native">Saved original note.</textarea></label>')
probe_page=ctx_after.new_page();probe_page.goto('http://127.0.0.1:24571/keyboard-native-control.html');f=probe_page.locator('#native');f.click();probe_page.keyboard.press('Control+End');probe_page.keyboard.type(' / Review214 confirmed.',delay=40);probe_page.keyboard.press('Control+z');print('NATIVE_CONTROL',f.input_value());probe_page.close()
import zipfile
for f in (ART/'before'/paths['bookshop']).glob('*.zip'):
 print('BOOKZIP',f.name,zipfile.ZipFile(f).namelist())
