from pathlib import Path
import json,traceback,datetime,email,email.policy,urllib.parse
import browser_helpers as h
URL='http://127.0.0.1:19544/studies/plain-brief-photography/refinement-6/'
ORIGINAL=json.loads((h.EV/'photography-transfer-followup-export.json').read_text())
FIELDS=['service','people','month','date','timing','location','purpose','notes','name','contact']
def values():return {k:h.page.locator('#'+k).input_value() for k in FIELDS}
def business_equal(a,b):return all(a[k]==b[k] for k in FIELDS+['schema','references'])
def compare(a,b,name):
 out={'source':a,'restored':b,'comparisons':[{'key':k,'source':a[k],'restored':b[k],'equal':a[k]==b[k]} for k in a],'differences':[{'key':k,'source':a[k],'restored':b[k]} for k in a if a[k]!=b[k]]}
 h.write(name,out);return out
def menu_close():
 if h.page.locator('#draft-menu').evaluate('(e)=>e.open'):h.page.locator('#draft-menu>summary').click()
def settle_sw():
 h.page.evaluate('navigator.serviceWorker.ready')
 h.page.wait_for_function('navigator.serviceWorker.controller !== null')
def offline_open(profile,tag):
 p=h.launch(profile,offline=True,width=390,height=480)
 initial=[x.url for x in h.ctx.pages]
 assert all(x=='about:blank' for x in initial),initial
 p.goto(URL+'#inquiry');p.wait_for_timeout(150)
 proof={'initialPagesBeforeNavigation':initial,'offlineBeforeFirstNavigation':True,'url':p.url,'values':values(),'bodyText':p.locator('body').inner_text(),'controller':p.evaluate('!!navigator.serviceWorker.controller'),'loadedImages':p.locator('img').evaluate_all('(els)=>els.filter(e=>e.offsetParent).map(e=>({src:e.getAttribute("src"),complete:e.complete,naturalWidth:e.naturalWidth}))')}
 h.write(tag+'.json',proof);return p
try:
 p=h.launch('functional-source-attempt1',width=1440,height=1000);p.goto(URL);p.evaluate('document.fonts.ready')
 h.shot('candidate-first-desktop');h.go_inquiry()
 assert all(p.locator('#'+k).input_value()==('flexible' if k=='timing' else '') for k in FIELDS)
 result=h.native_import(h.EV/'photography-transfer-followup-export.json');assert '已匯入' in result
 assert values()=={k:ORIGINAL[k] for k in FIELDS}
 menu_close();h.shot('candidate-full-inquiry-desktop')
 notes=p.locator('#notes');before=notes.input_value()
 old='改為 1 月 17 日下午 14:30 開始，先拍兩位創辦人，其餘三位夥伴於 15:30 到場。'
 new='仍於 1 月 17 日下午 14:30 開始，先拍兩位創辦人，其餘三位夥伴改在 15:45 到場。'
 pos=before.index(old);notes.click();p.keyboard.press('Control+Home')
 for i in range(pos):p.keyboard.press('ArrowRight')
 p.keyboard.down('Shift')
 for i in range(len(old)):p.keyboard.press('ArrowRight')
 p.keyboard.up('Shift')
 selection=notes.evaluate('(e)=>({start:e.selectionStart,end:e.selectionEnd,selected:e.value.slice(e.selectionStart,e.selectionEnd)})')
 assert selection['selected']==old,selection
 p.keyboard.insert_text(new);after=notes.input_value();assert after==before.replace(old,new,1)
 h.shot('native-middle-1-edited')
 p.keyboard.press('Control+z');undo=notes.input_value();assert undo==before;h.shot('native-middle-2-undo')
 p.keyboard.press('Control+Shift+z');redo=notes.input_value();assert redo==after;h.shot('native-middle-3-shift-redo')
 p.keyboard.press('Control+z');p.keyboard.press('Control+y');redo_y=notes.input_value();assert redo_y==after
 h.shot('native-middle-4-control-y')
 p.keyboard.press('Control+z');assert notes.input_value()==before
 p.locator('#save-draft').click()
 h.write('native-middle-undo-redo.json',{'selection':selection,'original':before,'replacement':new,'edited':after,'afterUndo':undo,'afterControlShiftZ':redo,'afterControlY':redo_y,'finalOriginalRestored':notes.input_value()})
 # Malformed files are chosen through the native chooser; the complete current draft must remain.
 (h.ART/'invalid-json.json').write_text('{"schema":"manri-inquiry/v1",')
 (h.ART/'wrong-schema.json').write_text(json.dumps({'schema':'not-manri','notes':before}))
 import_checks=[]
 for filename in ['invalid-json.json','wrong-schema.json']:
  prior=values();feedback=h.native_import(h.ART/filename);after_values=values()
  assert prior==after_values and '無法匯入' in feedback
  import_checks.append({'file':filename,'feedback':feedback,'before':prior,'after':after_values});menu_close()
 # A valid full import can be undone without changing any original field or order.
 alternative={**ORIGINAL,'notes':ORIGINAL['notes']+'\n\n匯入復原檢查：這份完整副本暫時加上場勘安排，復原後應回到原本完整需求。'}
 (h.ART/'alternative-complete-native.json').write_text(json.dumps(alternative,ensure_ascii=False))
 h.native_import(h.ART/'alternative-complete-native.json')
 assert notes.input_value()==alternative['notes']
 p.get_by_role('button',name='復原匯入',exact=True).click()
 assert values()=={k:ORIGINAL[k] for k in FIELDS};menu_close()
 h.write('native-import-normal-and-abnormal.json',{'abnormal':import_checks,'validAlternativeFullRecord':alternative,'afterUndoFullFields':values()})
 p.locator('#copy-inquiry').click();clipboard=p.evaluate('navigator.clipboard.readText()')
 inquiry=p.locator('#inquiry-text').input_value();assert clipboard==inquiry
 for k in ['name','contact','purpose','notes','month','date']:assert ORIGINAL[k] in clipboard,k
 assert [clipboard.index(ref) for ref in ORIGINAL['references']]==sorted(clipboard.index(ref) for ref in ORIGINAL['references'])
 for text in ['120 分鐘','25 張精修','1 人','2–3 套','自有品牌網站與社群','14 個工作天','廣告投放用途']:assert text in clipboard,text
 (h.EV/'actual-clipboard.txt').write_text(clipboard)
 exported=h.native_download('source-before-handoff.json');assert business_equal(exported,ORIGINAL);menu_close()
 p.locator('#open-handoff').click()
 capability=p.evaluate('({share:typeof navigator.share,canShare:typeof navigator.canShare,isSecureContext})')
 h.write('native-platform-capability.json',capability)
 p.locator('#email-inquiry').click();assert not p.locator('#recipient').evaluate('(e)=>e.validity.valid')
 recipient='studio-recipient@review.invalid'
 p.locator('#recipient').fill(recipient)
 logs=[];p.on('console',lambda m:logs.append({'type':m.type,'text':m.text}))
 p.locator('#email-inquiry').click();href=p.locator('#mail-draft-link').get_attribute('href')
 parsed=urllib.parse.urlsplit(href);params=urllib.parse.parse_qs(parsed.query)
 assert urllib.parse.unquote(parsed.path)==recipient
 assert params['body'][0].replace('\r\n','\n')==inquiry
 h.write('actual-mailto-handoff.json',{'testRecipient':recipient,'testScope':'The recipient is an isolated QA address. The real mailto entry was activated. No message was sent. This environment may have no registered mail application.','href':href,'subject':params['subject'][0],'body':params['body'][0],'visibleStatus':p.locator('#handoff-status').inner_text(),'browserConsole':logs})
 h.shot('actual-mailto-dialog')
 with p.expect_download() as download:p.locator('#download-email').click()
 eml_path=h.EV/'actual-mail-draft.eml';download.value.save_as(str(eml_path))
 message=email.message_from_bytes(eml_path.read_bytes(),policy=email.policy.default)
 text_body=message.get_body(preferencelist=('plain',)).get_content().rstrip('\r\n')
 assert text_body==inquiry
 attachment=list(message.iter_attachments())[0];native_attachment=json.loads(attachment.get_payload(decode=True).decode('utf-8'))
 assert native_attachment==exported
 h.write('actual-email-file-comparison.json',{'to':str(message['To']),'subject':str(message['Subject']),'body':text_body,'nativeAttachment':native_attachment,'expectedNative':exported,'everyNativeValueEqual':native_attachment==exported,'bodyEqualsActualClipboard':text_body==clipboard})
 p.locator('#close-handoff').click()
 assert values()=={k:ORIGINAL[k] for k in FIELDS}
 settle_sw();h.close_browser()
 p=offline_open('functional-source-attempt1','source-whole-browser-offline-first-open')
 assert values()=={k:ORIGINAL[k] for k in FIELDS}
 extra='\n\nEvolution76 follow-up: Keep the west-window pottery sequence before the pastry counter. 雨天改在騎樓集合，請保留助行器通道；Camille 會攜帶完整雙語冊樣。'
 p.locator('#notes').click();p.keyboard.press('Control+End');p.keyboard.insert_text(extra);p.locator('#save-draft').click()
 final=h.native_download('source-final-native.json');assert final['notes']==ORIGINAL['notes']+extra
 h.write('additional-authored-followup.json',{'text':extra,'fullExpectedNotes':ORIGINAL['notes']+extra})
 h.shot('source-offline-saved')
 h.close_browser()
 p=offline_open('functional-source-attempt1','source-second-whole-browser-offline-open')
 assert values()=={k:final[k] for k in FIELDS}
 p.locator('#notes').click();p.keyboard.press('Control+End');assert p.locator('#notes').is_editable()
 h.close_browser()
 p=h.launch('functional-transfer-attempt1',width=390,height=844);p.goto(URL);h.go_inquiry()
 assert p.locator('#notes').input_value()=='' and p.locator('#name').input_value()==''
 h.native_import(h.EV/'source-final-native.json');assert values()=={k:final[k] for k in FIELDS}
 restored=h.native_download('restored-final-native.json')
 result=compare(final,restored,'native-fresh-transfer-comparison.json')
 assert all(d['key'] in ['updatedAt','savedAt'] for d in result['differences'])
 menu_close();settle_sw();h.close_browser()
 p=offline_open('functional-transfer-attempt1','restored-whole-browser-offline-first-open')
 assert values()=={k:final[k] for k in FIELDS}
 p.locator('#notes').click();p.keyboard.press('Control+End');p.keyboard.insert_text('\nTransfer reopen edit.');p.keyboard.press('Control+z')
 assert p.locator('#notes').input_value()==final['notes']
 p.locator('#save-draft').click();h.shot('restored-offline-complete-editable')
 h.write('functional-complete.json',{'success':True,'sourceOriginal':ORIGINAL,'sourceFinal':final,'restored':restored,'nativeDifferences':result['differences'],'noExternalMessagesSent':True,'profiles':['functional-source-attempt1','functional-transfer-attempt1']})
except Exception:
 h.write('functional-attempt1-failure.json',{'traceback':traceback.format_exc(),'url':h.page.url if h.page else None})
 raise
finally:
 h.close_browser();h.pw.stop()
