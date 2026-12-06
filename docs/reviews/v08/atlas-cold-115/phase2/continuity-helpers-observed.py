def differences(a,b,path=''):
 out=[]
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  for key in sorted(set(a)|set(b)):
   if key not in a or key not in b:out.append({'path':path+'/'+key,'before':a.get(key),'after':b.get(key)})
   else:out.extend(differences(a[key],b[key],path+'/'+key))
 elif isinstance(a,list):
  if len(a)!=len(b):out.append({'path':path+'/length','before':len(a),'after':len(b)})
  for i,(left,right) in enumerate(zip(a,b)):out.extend(differences(left,right,path+'/'+str(i)))
 elif a!=b:out.append({'path':path,'before':a,'after':b})
 return out
async def native_export(target,path):
 if 'repair=' in target.url:await target.get_by_role('button',name='Back to bench',exact=True).click()
 await target.locator('#overview').wait_for(state='visible')
 await target.locator('#backup-menu summary').click()
 async with target.expect_download() as event:await target.get_by_role('button',name='Export backup',exact=True).click()
 download=await event.value
 await download.save_as(str(path))
 record={'suggestedFilename':download.suggested_filename,'failure':await download.failure(),'path':str(path),'bytes':path.stat().st_size}
 (path.parent/(path.stem+'-download-observation.json')).write_text(json.dumps(record,indent=2))
 return json.loads(path.read_text())
async def read_all_native(target,expectedRecords):
 if 'repair=' in target.url:await target.get_by_role('button',name='Back to bench',exact=True).click()
 await target.locator('#overview').wait_for(state='visible')
 await target.get_by_role('button',name='All',exact=True).click()
 displayedOrder=await target.locator('.repair-row').evaluate_all('(els)=>els.map(e=>e.dataset.open)')
 reports=[]
 for record in expectedRecords:
  await target.locator('[data-open="'+record['id']+'"]').click()
  await target.locator('#bike').wait_for(state='visible')
  fields={key:await target.locator('#'+key).input_value() for key in ['bike','owner','status','received','due','problem','notes']}
  tasks=await target.locator('.task-row').evaluate_all('(els)=>els.map((e,i)=>({id:e.dataset.task,order:i,text:e.querySelector("input[type=text]").value,done:e.querySelector("input[type=checkbox]").checked}))')
  parts=await target.locator('.part-row').evaluate_all('(els)=>els.map((e,i)=>({id:e.dataset.part,order:i,name:e.querySelector("[data-field=name]").value,quantity:Number(e.querySelector("[data-field=quantity]").value),unitPrice:Number(e.querySelector("[data-field=unitPrice]").value)}))')
  expectedTasks=[{k:t[k] for k in ['id','order','text','done']} for t in record['tasks']]
  expectedParts=[{k:p[k] for k in ['id','order','name','quantity','unitPrice']} for p in record['parts']]
  reports.append({'id':record['id'],'fields':fields,'tasks':tasks,'parts':parts,'fullFieldsExact':fields=={k:record[k] for k in fields},'taskIdsOrderAndFieldsExact':tasks==expectedTasks,'partIdsOrderAndFieldsExact':parts==expectedParts,'saveState':await target.locator('#save-status').inner_text(),'url':target.url})
  await target.get_by_role('button',name='Back to bench',exact=True).click()
 return {'displayedOrder':displayedOrder,'expectedOrder':[r['id'] for r in expectedRecords],'orderExact':displayedOrder==[r['id'] for r in expectedRecords],'repairs':reports}
