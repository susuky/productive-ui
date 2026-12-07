
def set_zoom(ctx,page,scale):
 worker=next((w for w in ctx.service_workers if w.url.startswith('chrome-extension://')),None)
 if worker is None:worker=ctx.wait_for_event('serviceworker',predicate=lambda w:w.url.startswith('chrome-extension://'))
 result=worker.evaluate("""async ({url,scale})=>{const tabs=await chrome.tabs.query({});const t=tabs.find(t=>t.url===url);if(!t)throw Error('Tab URL not found');await chrome.tabs.setZoomSettings(t.id,{mode:'automatic',scope:'per-tab'});await chrome.tabs.setZoom(t.id,scale);return {tab:t.id,zoom:await chrome.tabs.getZoom(t.id),url:t.url};}""",{'url':page.url,'scale':scale})
 page.wait_for_timeout(300)
 result['viewport']=page.evaluate('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio})');event('native-zoom',**result);return result
def close_overlays(p):
 p.keyboard.press('Escape')
 for s in p.locator('details[open]>summary').all():
  if s.is_visible():s.click()
def baseline_work(group,prefix):
 for k,p in group.items():
  close_overlays(p)
  if k=='stillwork':
   p.locator('[data-scene="editor"]:visible').click()
   selected=p.locator('[data-note][aria-pressed="true"]')
   if selected.count():selected.click()
  elif k=='bookshop':p.get_by_role('button',name='取書台',exact=True).click()
  elif k=='photography':
   if not p.url.endswith('#inquiry'):p.get_by_role('link',name='詢問草稿',exact=True).click()
  elif k=='frame':
   first=p.locator('.record[aria-current="true"]')
   if first.count():first.click()
  p.evaluate('document.fonts.ready')
  shot(p,prefix+'-'+k+'-desktop')
  print('CURRENT_WORK',prefix,k,p.url,p.inner_text('body')[:700])
