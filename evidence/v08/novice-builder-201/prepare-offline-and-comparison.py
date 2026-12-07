import socket,threading,http.server,functools,base64,shutil
from pathlib import Path
from datetime import datetime,timezone
sw=P/'sw.js';sw.write_text(sw.read_text().replace('frame-studio-offline-v2','frame-studio-offline-v3'))
page.set_viewport_size({'width':1440,'height':1000});page.reload(wait_until='networkidle')
page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update();}")
page.wait_for_function("async()=>!!navigator.serviceWorker.controller&&(await caches.keys()).includes('frame-studio-offline-v3')")
page.reload(wait_until='networkidle')
page.locator('[data-filter="all"]').click();page.locator('[data-id="'+job_id+'"]').click()
page.evaluate('window.scrollTo(0,0)')
final_archive=export_native('final-native-workspace.json')
page.locator('[data-id="'+job_id+'"]').click();page.evaluate('window.scrollTo(0,0)')
page.screenshot(path=str(E/'final-desktop.jpg'),quality=90,animations='disabled')
matched={'data_file':'final-native-workspace.json','job_id':job_id,'viewport':{'width':1440,'height':1000},'final':{'list':measure(page,'#records','.record'),'pricing':measure(page,'.pricing'),'audit':audit_page(page)}}
page.set_viewport_size({'width':390,'height':844});page.evaluate('window.scrollTo(0,0)')
page.screenshot(path=str(E/'final-phone-detail.jpg'),quality=90,animations='disabled')
page.locator('#photo-preview').click();page.screenshot(path=str(E/'final-phone-original.jpg'),quality=90,animations='disabled');page.locator('[data-close="photo-dialog"]').click()
page.locator('#back-list').click();page.screenshot(path=str(E/'final-phone-list.jpg'),quality=90,animations='disabled')
quote_page=browser.new_page();quote_page.set_viewport_size({'width':1100,'height':1000});quote_page.goto((E/'final-customer-quote.html').as_uri(),wait_until='load');quote_page.wait_for_function('document.images[0].complete&&document.images[0].naturalWidth>0')
quote_page.screenshot(path=str(E/'final-quote-preview.jpg'),quality=90,animations='disabled');quote_page.pdf(path=str(E/'final-customer-quote.pdf'),format='A4',print_background=True);quote_page.close()
port_probe=socket.socket();port_probe.bind(('127.0.0.1',24441));port_probe.close()
class QuietStudyHandler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
comparison_server=http.server.ThreadingHTTPServer(('127.0.0.1',24441),functools.partial(QuietStudyHandler,directory=str(E/'first-working')))
comparison_thread=threading.Thread(target=comparison_server.serve_forever,daemon=True);comparison_thread.start()
comparison_page=browser.new_page();comparison_page.set_viewport_size({'width':1440,'height':1000});comparison_page.goto('http://127.0.0.1:24441/',wait_until='networkidle');comparison_page.wait_for_selector('#data-open');comparison_page.locator('#data-open').click();comparison_page.locator('#import-file').set_input_files(str(E/'final-native-workspace.json'));comparison_page.locator('#confirm-action').click();comparison_page.wait_for_function("document.querySelector('#list-notice').textContent.includes('已匯入')")
comparison_page.locator('[data-id="'+job_id+'"]').click();comparison_page.evaluate('window.scrollTo(0,0)');assert comparison_page.locator('#title').input_value()==original['title'];assert comparison_page.locator('#total').inner_text()=='1,664'
comparison_page.screenshot(path=str(E/'matched-first-desktop.jpg'),quality=90,animations='disabled');matched['first']={'list':measure(comparison_page,'#records','.record'),'pricing':measure(comparison_page,'.pricing')}
comparison_page.set_viewport_size({'width':390,'height':844});comparison_page.evaluate('window.scrollTo(0,0)');comparison_page.screenshot(path=str(E/'matched-first-phone.jpg'),quality=90,animations='disabled');comparison_page.close()
(E/'matched-comparison.json').write_text(json.dumps(matched,ensure_ascii=False,indent=2))
# Cache a fresh, empty independent workspace before taking all servers offline.
transfer_context=pw.chromium.launch_persistent_context(str(W/'transfer-profile'),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disk-cache-dir='+str(W/'transfer-cache')],viewport={'width':1440,'height':1000},accept_downloads=True)
transfer_page=transfer_context.pages[0];transfer_page.goto('http://127.0.0.1:24440/studies/frame-studio/',wait_until='networkidle');transfer_page.wait_for_function('!!navigator.serviceWorker.controller');transfer_page.locator('#data-open').click();transfer_page.locator('#remove-samples').click();transfer_page.locator('#confirm-action').click();transfer_page.wait_for_function("document.querySelectorAll('#records .record').length===0");transfer_page.locator('[data-close="data-dialog"]').click()
transfer_page.screenshot(path=str(E/'transfer-empty-online.jpg'),quality=88,animations='disabled')
assert transfer_page.locator('#records .record').count()==0
transfer_context.new_cdp_session(transfer_page).send('Network.clearBrowserCache');transfer_context.close()
print('PREPARED_FINAL',len(final_archive['records']),len(final_archive['drafts']),'first working matched, independent workspace empty')
