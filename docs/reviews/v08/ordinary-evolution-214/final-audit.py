p=ART/'after'/paths['photography']/'app.js';s=p.read_text();needle="try{const stored=localStorage.getItem(STUDIO_KEY);if(stored)studio=readStudio(JSON.parse(stored));}catch(error){studioError=true;}"
assert needle in s
s=s.replace(needle,needle+"\nif(studio.inquiries.some(item=>item.id===studio.selectedId&&['booked','closed'].includes(item.status)))studioFilter='all';\n$('studio-filter').value=studioFilter;")
p.write_text(s)
p=ART/'after'/paths['photography']/'sw.js';p.write_text(p.read_text().replace('ordinary-214-v3','ordinary-214-v6'))
p=pages_after['photography'];fresh_source(p);p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
a=photo_owner_export(p,'selection-fixed-before');p.reload();b=photo_owner_export(p,'selection-fixed-after')
d=differences(json.loads(a.read_text()),json.loads(b.read_text()))
(EV/'native/photography-owner-selection-fixed-differences.json').write_text(json.dumps(d,ensure_ascii=False,indent=2));assert not d;print('OWNER_SELECTION_FIXED')
def control_measure(p,selectors):
 result={}
 for selector in selectors:
  if p.locator(selector).count():
   try:result[selector]=p.evaluate('opts=>{'+measure_source+';return measureWorkspace(opts)}',{'workspace':selector})
   except Exception as error:result[selector]={'notVisible':str(error).splitlines()[0]}
 return result
for k in ['stillwork','morrow','frame']:
 p=pages_match[k];fresh_source(p);open_work(k,p,ctx_match,'after')
 for label,w,h,z in [('desktop',1440,900,1),('200',1440,900,2),('320',320,740,1)]:
  reset_view(p,ctx_match,w,h,z);shot(p,f'final-after-{k}-{label}');measure(k,p,'after','final-'+label);audit(k,p,'final-'+label)
  if k in ['morrow','frame']:
   selectors=['#quantity','#due','#status','#compare'] if k=='morrow' else ['#width','#height','#title']
   data=control_measure(p,selectors);(EV/'benchmarks'/f'after-{k}-final-{label}-controls.json').write_text(json.dumps(data,indent=2))
 for root in [True,False]:
  reset_view(p,ctx_match);label='final-text2-root' if root else 'final-text2-fixed-root'
  enlarged=p.evaluate('async opts=>{'+text_source+';return await enlargeText(opts)}',{'factor':2,'includeRoot':root})
  (EV/'audits'/f'{k}-{label}-application.json').write_text(json.dumps(enlarged,ensure_ascii=False,indent=2))
  shot(p,f'after-{k}-{label}');audit(k,p,label);p.evaluate('()=>{'+text_source+';restoreText()}')
  print('FINAL_TEXT',k,label,enlarged['complete'])
for k in ['morrow','frame']:
 p=pages_before[k];open_work(k,p,ctx_before,'before')
 for label,w,h,z in [('200',1440,900,2),('320',320,740,1)]:
  reset_view(p,ctx_before,w,h,z)
  data=control_measure(p,['#quantity','#due','#status','#compare'] if k=='morrow' else ['#width','#height','#title'])
  (EV/'benchmarks'/f'before-{k}-final-{label}-controls.json').write_text(json.dumps(data,indent=2))
p=pages_match['photography'];fresh_source(p);reset_view(p,ctx_match);p.goto(p.url.split('#')[0]+'#studio')
p.locator('#studio-transfer>summary').click();choose(p,p.locator('#studio-import'),EV/'native/photography-owner-input.json');p.locator('#studio-confirm-import').click()
for label,w,h,z in [('desktop',1440,900,1),('200',1440,900,2),('320',320,740,1)]:
 reset_view(p,ctx_match,w,h,z);p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
 reset_view(p,ctx_match,w,h,z);shot(p,'final-photography-owner-'+label);audit('photography-owner',p,label)
 if label!='desktop':
  p.locator('[data-studio-action="back"]').click();reset_view(p,ctx_match,w,h,z);shot(p,'final-photography-queue-'+label);audit('photography-queue',p,label)
reset_view(p,ctx_match)
for root in [True,False]:
 label='text2-root' if root else 'text2-fixed-root'
 enlarged=p.evaluate('async opts=>{'+text_source+';return await enlargeText(opts)}',{'factor':2,'includeRoot':root})
 (EV/'audits'/f'photography-owner-{label}-application.json').write_text(json.dumps(enlarged,ensure_ascii=False,indent=2))
 shot(p,'final-photography-owner-'+label);audit('photography-owner',p,label);p.evaluate('()=>{'+text_source+';restoreText()}')
 print('OWNER_TEXT',label,enlarged['complete'])
pages=pages_after
