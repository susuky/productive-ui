AFTER_URLS={
 'A':'http://127.0.0.1:5840/studies/current-input/new-product/refinement-12/app/',
 'P':'http://127.0.0.1:5840/studies/plain-brief-pottery/refinement-7/app/',
 'G':'http://127.0.0.1:5840/studies/plain-brief-gear/refinement-6/app/'}
DOWNLOADS={'A':'A12-after-actual.json','P':'P7-after-actual.json','G':'G6-after-actual.json'}
def business_data(product,value):
 if product=='A':return value['notes']
 if product=='P':return value['classes']
 return {'gear':value['data']['gear'],'loans':value['data']['loans']}
async def fresh_roundtrips():
 results={}
 for product in ['A','P','G']:
  key=product+'-fresh'
  contexts[key]=await browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
  initial=await contexts[key].storage_state()
  emit('fresh-context',{'key':key,'cookies':len(initial['cookies']),'origins':len(initial['origins'])})
  p=await contexts[key].new_page();pages[key]=p;await watch(p,key)
  await p.goto(AFTER_URLS[product]);await p.wait_for_timeout(400)
  await native_import(product,p,EV/'downloads'/DOWNLOADS[product],key)
  if product=='A':await p.get_by_role('button').filter(has_text=DATA['A']['bean']).first.click()
  if product=='P':await p.get_by_role('button').filter(has_text=DATA['P']['title']).first.click()
  await p.wait_for_timeout(250);await capture(p,key+'-original-record')
  await native_export(product,p,EV/'downloads'/(product+'-fresh-reexport-actual.json'),key)
  original=json.loads((EV/'downloads'/DOWNLOADS[product]).read_text())
  returned=json.loads((EV/'downloads'/(product+'-fresh-reexport-actual.json')).read_text())
  equal=business_data(product,original)==business_data(product,returned)
  results[product]={'emptyCookies':len(initial['cookies']),'emptyOrigins':len(initial['origins']),'download':DOWNLOADS[product],'reexport':product+'-fresh-reexport-actual.json','businessRecordsExact':equal}
  emit('native-roundtrip',results[product]);assert equal
 (EV/'native-roundtrip-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 return results
