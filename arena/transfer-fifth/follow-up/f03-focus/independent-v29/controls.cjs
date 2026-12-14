const {main,save,open}=require('./suite.cjs')
main(async(work,b,sizes)=>{await work('controls',sizes[0],async a=>{
 await open(a);await a.act('#boxIris');await a.act('#rect_width input');await a.mark('value')
 console.log(await a.page.locator('#rect_width').evaluate(e=>[...e.shadowRoot.querySelectorAll('*')].map(t=>[t.tagName,t.id,t.className]).filter(([t,id])=>id)))
 await a.act('#tool_select');await a.act('#palette-toggle');await a.act('#palette-new');await a.type('Reed');await a.act('#palette-save');await a.act('#palette-edit');save('edit.json',await a.inspect());await a.mark('edit',{},true);await a.key('Escape');await a.act('#palette-toggle')
 await a.act('#main_button');let m=await a.page.locator('se-menu-item').evaluateAll(e=>e.map(l=>[l.id,l.getAttribute('label')]));console.log(m)
 let id=m.find(e=>/pref/i.test(e.join(' ')))?.[0];if(id){await a.act('#'+id);await a.mark('prefs',{},true);save('prefs.json',await a.inspect());await a.key('Escape')}
 await a.act('#sidepanel_handle');await a.mark('layer',{},true);save('layer.json',await a.inspect())
})})
