import json
audit_source=(root/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export ','')
measure_source=(root/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export ','')
enlarge_source=(root/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
def audit_page(pg,root_selector='body'):
 return pg.evaluate('(options)=>{'+audit_source+';return auditInterface(options)}',{'root':root_selector})
def measure(pg,selector,records=None,text=None):
 try:return pg.evaluate('(options)=>{'+measure_source+';return measureWorkspace(options)}',{'workspace':selector,'records':records,'text':text})
 except Exception as ex:return {'unavailable':str(ex),'selector':selector,'rect':pg.locator(selector).bounding_box()}
page.set_viewport_size({'width':320,'height':480});page.reload(wait_until='networkidle');page.wait_for_selector('#material-options');page.evaluate('window.scrollTo(0,0)')
results=[]
for mode in ['root','descendants']:
 page.evaluate('window.scrollTo(0,0)')
 page.add_script_tag(content=enlarge_source)
 enlarged=page.evaluate('opts=>enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})
 page.screenshot(path=str(E/('enlarged-'+mode+'-observed.jpg')),quality=85,animations='disabled')
 observation={'mode':mode,'initial':enlarged,'audit':audit_page(page),'controls_initial':{}}
 for selector in ['#title','.identity summary','#photo-preview','#width','#height','#material-options','#quote-download','#save-job']:
  observation['controls_initial'][selector]=measure(page,selector)
 try:
  page.locator('[data-material="aluminum:low"]').click(timeout=5000)
  observation['after_interaction']=page.evaluate("()=>observeEnlargedText('material-choice')")
  observation['actual_material']=page.locator('#frame').input_value()+':'+page.locator('#glass').input_value()
  observation['remeasured']=page.evaluate('opts=>enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})
  page.locator('#save-job').click(timeout=5000);page.wait_for_function("document.querySelector('#save-feedback').textContent==='已儲存在本機'",timeout=5000)
  observation['save_result']=page.locator('#save-feedback').inner_text()
  page.locator('#data-open').click(timeout=5000)
  observation['menu_after_render']=page.evaluate("()=>observeEnlargedText('data-menu-open')")
  page.screenshot(path=str(E/('enlarged-'+mode+'-menu.jpg')),quality=85,animations='disabled')
  observation['menu_audit']=audit_page(page,'#data-dialog')
  page.get_by_role('button',name='關閉資料與設定').click(timeout=5000)
 except Exception as ex:observation['interaction_failure']=str(ex)
 page.evaluate('()=>restoreText()')
 results.append(observation)
 (E/('enlarged-'+mode+'-observed.json')).write_text(json.dumps(observation,ensure_ascii=False,indent=2))
 print('TEXT_CHECK',mode,'overflow',observation['audit']['findings'],'interaction',observation.get('interaction_failure'),observation.get('save_result'))
page.set_viewport_size({'width':390,'height':844});page.reload(wait_until='networkidle')
print('SUPPORT_FIELD_SIZING',page.evaluate("CSS.supports('field-sizing','content')"))
