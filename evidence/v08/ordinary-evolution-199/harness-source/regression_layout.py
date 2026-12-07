def double_descendant_text(page,label):
 metrics=page.evaluate("""() => {
 const rootBefore=getComputedStyle(document.documentElement).fontSize;
 const nodes=[document.body,...document.body.querySelectorAll('*')].filter(el=>!['SCRIPT','STYLE','SVG','PATH'].includes(el.tagName));
 const sizes=nodes.map(el=>({el,px:parseFloat(getComputedStyle(el).fontSize)}));
 for(const {el,px} of sizes)el.style.setProperty('font-size',(px*2)+'px','important');
 return {rootBefore,rootAfter:getComputedStyle(document.documentElement).fontSize,count:sizes.length,measurements:sizes.filter(({el})=>el.matches('h1,input,textarea,button,summary,label')).map(({el,px})=>({tag:el.tagName,id:el.id,name:el.getAttribute('name'),originalPx:px,requestedPx:px*2,actualPx:parseFloat(getComputedStyle(el).fontSize)}))};
}""")
 record(label,metrics)
 assert metrics['rootBefore']==metrics['rootAfter']
 assert all(x['actualPx']==x['requestedPx'] for x in metrics['measurements'])
 return metrics
def layout_geometry(page,selector,label):
 result=page.locator(selector).evaluate("""el=>({viewport:[innerWidth,innerHeight],documentWidth:document.documentElement.scrollWidth,rect:el.getBoundingClientRect().toJSON(),controls:[...el.querySelectorAll('button,input,textarea,summary')].filter(x=>x.getClientRects().length).map(x=>({id:x.id,name:x.name||x.getAttribute('aria-label')||x.textContent.trim(),rect:x.getBoundingClientRect().toJSON()}))})""")
 record(label,result)
 return result
layout_contexts=[]
for kind,viewport in [('text2x',{'width':1440,'height':900}),('phone320short',{'width':320,'height':450})]:
 context=ctx.browser.new_context(viewport=viewport);layout_contexts.append(context)
 page=context.new_page();page.set_default_timeout(6000);page.goto('http://127.0.0.1:24421/demo/')
 ticket=sw_original['workspace']['tickets'][0]
 for field in ['subject','body','name','email']:page.locator('#inbox-start-form [name="'+field+'"]').fill(ticket[field])
 if kind=='text2x':double_descendant_text(page,'stillwork-actual-descendant-2x')
 page.locator('.entry-subject input').focus()
 page.screenshot(path=str(E/('stillwork-'+kind+'-cold-filled.png')))
 layout_geometry(page,'#inbox-start-form','stillwork-'+kind+'-form-geometry')
 fields=[]
 for i in range(4):
  fields.append(page.evaluate("document.activeElement.name"))
  page.keyboard.press('Tab')
 record('stillwork-'+kind+'-field-tab-sequence',fields)
 assert fields==['subject','body','name','email']
 page.locator('#inbox-start-form button[type=submit]').click()
 page.reload()
 save_path=native_export(page,'stillwork','stillwork-'+kind+'-first-save.json')
 saved=json.loads(save_path.read_text())['workspace']['tickets'][0]
 assert all(saved[k]==ticket[k] for k in ['subject','body','name','email'])
 native_import(page,'stillwork',E/'original-inputs/stillwork-offline-final.json')
 if kind=='text2x':page.reload();double_descendant_text(page,'stillwork-transfer-actual-descendant-2x')
 page.locator('.demo-options>summary').click()
 page.wait_for_timeout(100)
 page.screenshot(path=str(E/('stillwork-'+kind+'-transfer.png')))
 geometry=layout_geometry(page,'.demo-options-panel','stillwork-'+kind+'-transfer-geometry')
 assert geometry['documentWidth']<=viewport['width']
 transfer=native_export(page,'stillwork','stillwork-'+kind+'-full-transfer.json')
 compare_files(E/'original-inputs/stillwork-offline-final.json',transfer,'stillwork-'+kind+'-full-transfer')
 # Native typing under the same font/viewport condition, with every original field and PNG.
 mp=context.new_page();mp.set_default_timeout(6000);mp.goto('http://127.0.0.1:24421/studies/plain-brief-photography/#inquiry')
 native_import(mp,'manri',E/'original-inputs/manri-offline-final.json')
 if mp.locator('#draft-menu').get_attribute('open') is not None:mp.locator('#draft-menu>summary').click()
 if kind=='text2x':double_descendant_text(mp,'manri-actual-descendant-2x')
 result=undo_probe(mp,'manri-'+kind+'-native-undo')
 assert result['oneUndoRestoresBase'] and result['oneRedoRestoresTyped']
 mp.locator('#notes').press('Control+z')
 mp.screenshot(path=str(E/('manri-'+kind+'-after-native-undo.png')))
 layout_geometry(mp,'#inquiry-form','manri-'+kind+'-form-geometry')
 mp.locator('#save-draft').click();mp.reload()
 exported=native_export(mp,'manri','manri-'+kind+'-saved-reloaded.json')
 compare_files(E/'original-inputs/manri-offline-final.json',exported,'manri-'+kind+'-save-reload')
 media_compare(exported,'manri','manri-'+kind+'-complete-media')
record('related-layout-regressions-complete',{'conditions':['all actual body descendants at 2x; root font unchanged','320x450 short phone'],'nativeTransfers':'full original 197 workspaces with all PNGs'})
