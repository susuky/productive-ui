from pathlib import Path
import json,traceback
import browser_helpers as h
URL='http://127.0.0.1:19544/studies/plain-brief-photography/refinement-6/'
original=json.loads((h.EV/'source-final-native.json').read_text())
fields=['service','people','month','date','timing','location','purpose','notes','name','contact']
def start(script=None):
 h.close_browser()
 h.browser=h.pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 h.ctx=h.browser.new_context(viewport={'width':390,'height':844},permissions=['clipboard-read','clipboard-write'],accept_downloads=True,locale='zh-TW')
 if script:h.ctx.add_init_script(script)
 h.page=h.ctx.new_page();h.page.set_default_timeout(12000);h.page.goto(URL);return h.page
def close_menu():
 if h.page.locator('#draft-menu').evaluate('(e)=>e.open'):h.page.locator('#draft-menu>summary').click()
def compare(a,b):return [{'key':k,'before':a[k],'after':b[k],'equal':a[k]==b[k]} for k in a]
try:
 p=start();p.locator('header a[href="#work"]').click()
 for id in original['references']:p.locator('[data-save-photo="'+id+'"]').click()
 p.locator('[data-open-photo="brand-hands"]').click();p.locator('#use-photo').click()
 assert p.locator('#service').input_value()=='brand'
 p.locator('#people').fill(original['people']);p.locator('#month').fill(original['month'])
 p.locator('#timing').select_option(original['timing']);p.locator('#date').fill(original['date']);p.locator('#location').select_option(original['location'])
 for k in ['purpose','notes','name','contact']:p.locator('#'+k).fill(original[k])
 p.locator('#save-draft').click()
 created=h.native_download('created-through-visible-ui-native.json')
 assert all(created[k]==original[k] for k in fields+['schema','references'])
 h.write('visible-creation-comparison.json',{'originalCompleteNative':original,'createdCompleteNative':created,'comparisons':compare(original,created),'actions':'Three visible gallery save buttons in original order, open brand-hands, use this direction, native form inputs, Save and native JSON Download.'})
 close_menu();p.locator('.inquiry-back').click();p.locator('[data-filter="saved"]').click()
 p.locator('[data-open-photo="brand-studio"]').click()
 p.locator('#next-photo').click();assert p.locator('#photo-title').inner_text()=='自己的樣子'
 p.locator('#previous-photo').click();assert p.locator('#photo-title').inner_text()=='你正在做的事'
 p.keyboard.press('Escape');assert p.locator('#photo-dialog').evaluate('(e)=>!e.open')
 h.shot('actual-gallery-selection-and-navigation')
 h.close_browser()
 results=[]
 for mode in ['abort-files','resolve-files','resolve-text','data-error']:
  injected="""(()=>{
   window.__shareCalls=[];
   Object.defineProperty(navigator,'canShare',{configurable:true,value:(data)=>MODE!=='resolve-text'});
   Object.defineProperty(navigator,'share',{configurable:true,value:async(data)=>{
    const captured={title:data.title,text:data.text,files:await Promise.all((data.files||[]).map(async f=>({name:f.name,type:f.type,contents:await f.text()})))};
    window.__shareCalls.push(captured);
    if(MODE==='abort-files')throw new DOMException('Canceled in isolated platform-contract test','AbortError');
    if(MODE==='data-error')throw new DOMException('Unavailable target in isolated platform-contract test','DataError');
   }});
  })();""".replace('MODE',json.dumps(mode))
  p=start(injected);h.go_inquiry();h.native_import(h.EV/'source-final-native.json');before=h.native_download('share-'+mode+'-before.json');close_menu()
  text=p.locator('#inquiry-text').input_value()
  p.locator('#open-handoff').click()
  assert p.locator('#share-inquiry').is_visible()
  p.locator('#share-inquiry').click()
  p.wait_for_function('window.__shareCalls.length===1')
  p.wait_for_function('!document.getElementById("share-inquiry").disabled')
  call=p.evaluate('window.__shareCalls[0]');status=p.locator('#handoff-status').inner_text()
  assert call['text']==text and original['notes'] in call['text']
  if mode!='resolve-text':
   assert len(call['files'])==2
   assert call['files'][0]['contents']==text
   assert json.loads(call['files'][1]['contents'])==before
  else:assert call['files']==[]
  if mode=='abort-files':assert status=='分享未完成，草稿仍保留。'
  elif mode=='data-error':assert status.startswith('未能開啟系統分享')
  else:assert status.startswith('已交給系統分享')
  h.shot('isolated-share-'+mode)
  p.keyboard.press('Escape');assert p.locator('#open-handoff').evaluate('(e)=>document.activeElement===e')
  after=h.native_download('share-'+mode+'-after.json')
  assert all(after[k]==before[k] for k in fields+['schema','references'])
  results.append({'case':mode,'scope':'Controlled Web Share API boundary; native user data entered through the real chooser. This does not exercise an operating-system share sheet or send to a third party.','completePayload':call,'visibleStatus':status,'beforeCompleteNative':before,'afterCompleteNative':after,'comparisons':compare(before,after)})
  h.close_browser()
 h.write('isolated-share-contract-results.json',{'success':True,'cases':results,'noExternalMessagesSent':True})
except Exception:
 h.write('platform-attempt1-failure.json',{'traceback':traceback.format_exc(),'url':h.page.url if h.page else None})
 raise
finally:
 h.close_browser();h.pw.stop()
