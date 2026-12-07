frame_dir=ART/'after'/paths['frame']
style=frame_dir/'style.css'
(DOC/'frame-style-before-pointer-fix.css').write_text(style.read_text())
style.write_text(style.read_text()+'\n/* Empty photo feedback does not reserve a second grid row. */\n#photo-error:empty{display:none}\n@media(max-width:760px){#photo-error{grid-column:1/-1}}\n')
ix=frame_dir/'index.html';s=ix.read_text();assert 'href="style.css"' in s;ix.write_text(s.replace('href="style.css"','href="style.css?v=214"'))
sw=frame_dir/'sw.js';s=sw.read_text();assert 'frame-ordinary-214-v5' in s;sw.write_text(s.replace('frame-ordinary-214-v5','frame-ordinary-214-v6').replace("'./style.css'","'./style.css?v=214'").replace('"./style.css"','"./style.css?v=214"'))
print('FRAME_FINAL_SW',sw.read_text()[:550])
pages=pages_after;p=pages_after['frame'];reset_view(p,ctx_after);close_overlays(p)
export_native('frame','layout-current');close_overlays(p)
start_server('after',24571,ART/'after');ctx_after.set_offline(False);fresh_source(p);p.reload(wait_until='networkidle');p.wait_for_timeout(500)
assert p.locator('link[href*="style.css"]').get_attribute('href')=='style.css?v=214'
import_native('frame',EV/'native/frame-input.json');export_native('frame','pointer-matched-import');d=compare_files('frame','input','pointer-matched-import','pointer-full-input');assert all(x['path']=='$.exportedAt'for x in d);close_overlays(p)
p.get_by_role('button',name=re.compile('新店外婆的肖像')).click()
for label,w,h,z in [('desktop',1440,900,1),('200',1440,900,2),('320',320,740,1)]:
 reset_view(p,ctx_after,w,h,z);shot(p,'final2-after-frame-'+label);audit('frame',p,'final2-'+label)
 data=control_measure(p,['#width','#height','#title']);(EV/'benchmarks'/('after-frame-final2-'+label+'-controls.json')).write_text(json.dumps(data,indent=2))
 if label in ['200','320']:
  for selector in ['#width','#height']:
   assert data[selector]['workspace']['fullyVisible'] and data[selector]['workspace']['hitTest']['reachablePoints']==25,(label,selector,data)
   box=p.locator(selector).bounding_box();p.locator(selector).click(position={'x':box['width']/2,'y':box['height']-4})
   assert p.evaluate('document.activeElement.id')==selector[1:]
   event('frame-dimension-bottom-click',viewport=label,selector=selector,reachablePoints=25,focused=True,top=data[selector]['workspace']['top'])
for include_root in [True,False]:
 reset_view(p,ctx_after);label='final2-text2-root'if include_root else'final2-text2-fixed-root'
 enlarged=p.evaluate('async opts=>{'+text_source+';return await enlargeText(opts)}',{'factor':2,'includeRoot':include_root})
 (EV/'audits'/('frame-'+label+'-application.json')).write_text(json.dumps(enlarged,ensure_ascii=False,indent=2))
 assert enlarged['complete'];shot(p,'after-frame-'+label);audit('frame',p,label);p.evaluate('()=>{'+text_source+';restoreText()}')
reset_view(p,ctx_after);close_overlays(p);import_native('frame',EV/'native/frame-layout-current.json');export_native('frame','pointer-cold-before')
d=compare_files('frame','layout-current','pointer-cold-before','pointer-current-restored');assert all(x['path']=='$.exportedAt'for x in d)
p.evaluate('async()=>{await navigator.serviceWorker.ready}');frame_url=p.url
event('frame-pointer-cache-ready',caches=p.evaluate('caches.keys()'),url=frame_url)
old_chrome=[pid for pid in owned_descendants(os.getpid())if process_args(pid)and process_args(pid)[0].decode()==CHROME]
for name,ctx in list(contexts.items()):
 try:ctx.close()
 except Exception:pass
for name in list(servers):stop_server(name)
time.sleep(.25)
remaining=[]
for pid in old_chrome:
 try:
  if Path('/proc/'+str(pid)+'/stat').read_text().rsplit(') ',1)[1].split()[0]!='Z':remaining.append(pid)
 except FileNotFoundError:pass
port_results={}
for port in [24570,24571,24572,24573]:
 with socket.socket()as sock:port_results[str(port)]=sock.connect_ex(('127.0.0.1',port))!=0
assert not remaining and all(port_results.values())
event('frame-pointer-whole-shutdown',allOwnedChromeExited=True,portsRefused=port_results)
ctx_frame_final=browser('restore-empty',extension=ART/'zoom-tool');ctx_frame_final.set_offline(True)
p=ctx_frame_final.new_page();p.on('dialog',lambda d:d.accept());p.on('pageerror',lambda e:event('frame-pointer-cold-error',error=str(e)));p.goto(frame_url,wait_until='networkidle');p.evaluate('document.fonts.ready')
assert not p.evaluate('navigator.onLine');assert p.locator('link[href*="style.css"]').get_attribute('href')=='style.css?v=214'
pages={'frame':p};pages_after=pages;ctx_after=ctx_frame_final
export_native('frame','pointer-cold-after');d=compare_files('frame','pointer-cold-before','pointer-cold-after','pointer-final-cold');assert all(x['path']=='$.exportedAt'for x in d)
close_overlays(p);p.get_by_role('button',name=re.compile('新店外婆的肖像')).click()
if not p.locator('#notes').is_visible():p.locator('summary').filter(has_text='客戶備註').click()
field=p.locator('#notes');before=field.input_value();field.click();p.keyboard.press('Control+End');p.keyboard.type(' / pointer214',delay=40);expected=field.input_value();p.keyboard.press('Control+z');assert require_equal('frame','pointer-cold-native-undo',field.input_value(),before);p.keyboard.press('Control+Shift+z');assert require_equal('frame','pointer-cold-native-redo',field.input_value(),expected)
p.locator('#save-job').click();p.reload(wait_until='networkidle')
if not p.locator('#notes').is_visible():p.locator('summary').filter(has_text='客戶備註').click()
assert require_equal('frame','pointer-cold-next-save-reload',p.locator('#notes').input_value(),expected)
export_native('frame','pointer-cold-next-save')
prior_download=download;prior_shot=shot
def download(p,locator,name):return prior_download(p,locator,'pointer-final-'+name)
def shot(p,name):return prior_shot(p,'pointer-final-'+name)
try:run_originals('frame')
finally:download=prior_download;shot=prior_shot
(EV/'native/original-download-results-final.json').write_text(json.dumps(original_results,ensure_ascii=False,indent=2))
event('frame-pointer-final-complete',fullCold=True,nativeNextSave=True,originalExact=True,actual200PointerPoints=25)
print('FRAME_FINAL_POINTER_AND_COLD_PASS')
finalizer=(DOC/'finalize-runtime.py').read_text()
needle="summary['restore']['owner']="
addition="summary['framePointerFixCold']=json.loads((EV/'native/frame-pointer-final-cold-full-differences.json').read_text())\nassert all(x['path']=='$.exportedAt' for x in summary['framePointerFixCold'])\n"
assert needle in finalizer;finalizer=finalizer.replace(needle,addition+needle,1);(DOC/'finalize-runtime.py').write_text(finalizer)
exec(finalizer)
