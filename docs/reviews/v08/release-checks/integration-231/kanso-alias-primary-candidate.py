"""Replay primary search with an unavailable secondary alias endpoint."""
from pathlib import Path
import asyncio,json,sys,traceback
from playwright.async_api import async_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
sys.path.insert(0,str(ROOT/'docs/reviews/v08/kanso-search-layout-229'))
import native_support_qualified as ui
async def main():
 work=ROOT/'.artifacts/release-integration-231/kanso-alias-primary-4'
 ev=ROOT/'evidence/v08/release-checks/integration-231/kanso-alias-primary-4'
 work.mkdir();ev.mkdir()
 server=ui.OwnServer(ROOT/'.artifacts/release-integration-231/kanso-dist',work,24660,24661,ev)
 context=None
 pw=await async_playwright().start()
 result={'completed':False,'query':'紅色圈記','controlledCondition':'Primary search remains live; only /api/links/resolve receives HTTP503.'}
 try:
  await server.ready()
  context=await ui.launch(pw,work/'profile')
  page=context.pages[0]
  await ui.import_native(page,'http://127.0.0.1:24660/')
  result['secondaryRequestHits']=0
  async def reject_alias(route):
   result['secondaryRequestHits']+=1
   await route.fulfill(status=503,content_type='application/json',body=json.dumps({'error':'Alias endpoint unavailable'}))
  await context.route('**/api/links/resolve?*',reject_alias)
  result['secondaryUnavailable']=await ui.palette(page,result['query'],ev,'alias-unavailable')
  result['secondaryBody']=await page.get_by_role('dialog').inner_text()
  await page.keyboard.press('Escape')
  await context.unroute('**/api/links/resolve?*',reject_alias)
  result['ordinary']=await ui.palette(page,result['query'],ev,'ordinary')
  result['ordinaryBody']=await page.get_by_role('dialog').inner_text()
  assert result['secondaryRequestHits']>0,'The controlled secondary request must be observed'
  result['primaryResultsPreserved']=result['secondaryUnavailable']==result['ordinary'] and bool(result['ordinary'])
  assert result['primaryResultsPreserved']
  await page.keyboard.press('Escape')
  await context.route('**/api/links/resolve?*',reject_alias)
  result['noResults']=await ui.palette(page,'no-match-231-isolated-query',ev,'no-results-alias-unavailable')
  result['noResultErrorVisible']='Alias endpoint unavailable' in await page.get_by_role('dialog').inner_text()
  assert not result['noResults'] and result['noResultErrorVisible'] and result['secondaryRequestHits']==2
  result['completed']=True
 except Exception as error:result['fatal']={'error':str(error),'traceback':traceback.format_exc()}
 finally:
  ui.save_json(ev/'result.json',result)
  try:
   if context:await context.close()
  finally:
   await pw.stop()
   await server.close()
  result['ownedRuntimeClosed']=server.closed
  ui.save_json(ev/'result.json',result)
 print(json.dumps(result,ensure_ascii=False),flush=True)
asyncio.run(main())
