from pathlib import Path
import json,threading,functools,http.server,subprocess
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/ordinary-evolution-182'
namespace={};exec((D/'verify-native.py').read_text().split('\ndef run():')[0],namespace)
E=namespace['E']/'canonical-native';W=namespace['W']/'canonical-native';E.mkdir(exist_ok=True);W.mkdir(exist_ok=True);namespace['E']=E;namespace['W']=W
handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(R/'docs'))
server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
try:
 with namespace['sync_playwright']()as pw:
  c,p=namespace['launch'](pw,'canonical18')
  try:
   p.goto(namespace['O']+'/work/',wait_until='networkidle')
   card=p.locator('.work-image.manri img');assert card.get_attribute('src')=='assets/manri18.jpg'
   p.screenshot(path=str(E/'gallery-1440.jpg'),type='jpeg',quality=90,full_page=True)
   p.set_viewport_size({'width':390,'height':844});p.screenshot(path=str(E/'gallery-390.jpg'),type='jpeg',quality=90,full_page=True);assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   p.locator('.work-image.manri').click();assert p.url==namespace['O']+'/studies/plain-brief-photography/'
   url=p.url;p.set_viewport_size({'width':1440,'height':900});p.screenshot(path=str(E/'canonical18-hero-1440.jpg'),type='jpeg',quality=90)
   blank=p.evaluate('Object.keys(localStorage)');assert blank==[]
   source=R/'evidence/v08/ordinary-evolution-182/native/after18-saved-plus-pending.json'
   namespace['native_import'](p,source)
   for field in ['purpose','notes','contact']:assert p.locator('#'+field).get_attribute('maxlength')is None
   out=namespace['export'](p,'#download-draft','canonical18-native-reexport.json');assert out.read_bytes()==source.read_bytes()
   values=namespace['values'](p);expected=json.loads(source.read_text())
   for key,value in values.items():assert expected[key]==value
   namespace['dump']('native/all-ui-values.json',values)
   mime=namespace['complete_outputs'](p,'canonical18-native-reexport',out);media=namespace['media'](c,p,url,'canonical18')
   p.set_viewport_size({'width':320,'height':568});p.goto(url+'#inquiry',wait_until='networkidle');metric=p.evaluate(namespace['doublejs']);assert metric['rootFont']=='16px' and metric['zoom']=='1' and not metric['mismatches'] and not metric['overflow']
   p.locator('#notes').click();p.keyboard.press('Control+End');p.screenshot(path=str(E/'canonical18-long-tail-320-2x.jpg'),type='jpeg',quality=90)
   namespace['dump']('true2x.json',metric)
   p.locator('#contact').click();p.keyboard.press('Control+End');p.screenshot(path=str(E/'canonical18-contact-tail-320-2x.jpg'),type='jpeg',quality=90)
   p.set_viewport_size({'width':390,'height':844});p.goto(url+'#inquiry',wait_until='networkidle');p.locator('#purpose').click();p.keyboard.press('Control+End');p.screenshot(path=str(E/'canonical18-purpose-tail-390.jpg'),type='jpeg',quality=90)
   p.reload(wait_until='networkidle');reloaded=namespace['export'](p,'#download-draft','canonical18-reload-reexport.json');assert reloaded.read_bytes()==source.read_bytes()
   assert not namespace['events']
   result={'passed':True,'galleryImage':'docs/work/assets/manri18.jpg','nativeGalleryLinkOpened':True,'blankProfileKeys':blank,'completeObjectsEqual':json.loads(out.read_text())==expected,'completeNativeBytesEqual':True,'reloadBytesEqual':True,'nativeBytes':out.stat().st_size,'allTenUIFieldsEqual':True,'threeMaxlengthAttributesAbsent':True,'mime':mime,'media':media,'true2x':{'rootFont':metric['rootFont'],'zoom':metric['zoom'],'nodes':len(metric['nodes']),'mismatches':len(metric['mismatches']),'overflow':metric['overflow']},'pageErrors':namespace['events']}
   namespace['dump']('verification.json',result);print(json.dumps({'passed':True,'nativeBytes':result['nativeBytes'],'media':media,'true2x':result['true2x']}),flush=True)
  finally:namespace['close'](c)
finally:
 server.shutdown();server.server_close();thread.join()
