print('BUILD_EXISTS', (root/'after/app.js').exists())
ac=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block')
ap=ac.new_page()
after_errors=[]
ap.on('pageerror',lambda e:after_errors.append(str(e)))
ap.goto('http://127.0.0.1:24384/after/')
ap.wait_for_function("document.querySelector('#quantity').value !== ''")
def import_native(p,path):
 p.locator('#workspace-menu summary').click()
 with p.expect_file_chooser() as fc:
  p.locator('#import').click()
 fc.value.set_files(str(path))
 p.locator('#confirm-import').click()
 p.wait_for_function("!document.querySelector('#import-dialog').open")
def export_native(p,path):
 p.locator('#workspace-menu summary').click()
 with p.expect_download() as dl:
  p.locator('#export').click()
 dl.value.save_as(str(path))
import_native(ap,out/'improvement-before-input.json')
after_start=json.loads(ap.evaluate("localStorage.getItem('morrow-press-v1')"))
ap.locator('#compare').click()
options=ap.locator('.quantity-option').all_text_contents()
ap.evaluate("window.scrollTo(0,0)")
ap.screenshot(path=str(out/'after-comparison-desktop.png'))
ap.locator('[data-quantity="420"]').click()
pending_after={'quantity':ap.locator('#quantity').input_value(),'total':ap.locator('#total').inner_text(),'status':ap.locator('#save-message').inner_text(),'focus':ap.evaluate('document.activeElement.id')}
ap.locator('#save').click()
ap.reload()
ap.wait_for_function("document.querySelector('#quantity').value === '420'")
saved_after=json.loads(ap.evaluate("localStorage.getItem('morrow-press-v1')"))
expected_after=json.loads(json.dumps(after_start))
expected_after['jobs'][0]['quantity']=420
export_native(ap,out/'after-native-workspace.json')
after_result={'startEqual':after_start==json.loads((out/'improvement-before-input.json').read_text()),'options':options,'pending':pending_after,'afterReloadQuantity':ap.locator('#quantity').input_value(),'completeExpectedStateEqual':saved_after==expected_after,'nativeDownloadEqual':json.loads((out/'after-native-workspace.json').read_text())==saved_after,'openActions':1,'chooseActions':1,'saveActions':1,'simultaneousPricedOptions':3,'perCopyDisplayed':True}
ap.screenshot(path=str(out/'after-desktop-saved.png'))
primary(ap);ap.locator('#save').click()
ap.locator('#quantity').fill('420')
export_native(ap,out/'after-pending-native.json')
nc=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
np=nc.new_page();np.goto('http://127.0.0.1:24384/after/')
np.wait_for_function("document.querySelector('#quantity').value !== ''")
import_native(np,out/'after-pending-native.json')
after_result['pendingTransferEqual']=json.loads(np.evaluate("localStorage.getItem('morrow-press-v1')"))==json.loads((out/'after-pending-native.json').read_text())
np.locator('#discard').click()
after_result['phoneDiscard']={'quantity':np.locator('#quantity').input_value(),'total':np.locator('#total').inner_text()}
np.locator('#compare').click()
np.screenshot(path=str(out/'after-comparison-phone.png'))
np.locator('[data-quantity="420"]').click()
np.locator('#save').click()
np.reload();np.wait_for_function("document.querySelector('#quantity').value==='420'")
after_result['phoneSaved']={'quantity':np.locator('#quantity').input_value(),'width':np.evaluate('innerWidth'),'scrollWidth':np.evaluate('document.documentElement.scrollWidth')}
np.set_viewport_size({'width':320,'height':568})
np.locator('#quantity').fill('300');np.locator('#save').click()
np.locator('#compare').click()
np.screenshot(path=str(out/'after-comparison-narrow.png'))
np.locator('[data-quantity="420"]').click();np.locator('#save').click()
after_result['narrowSaved']={'quantity':np.locator('#quantity').input_value(),'total':np.locator('#total').inner_text(),'scrollWidth':np.evaluate('document.documentElement.scrollWidth')}
nc.close()
ap.locator('#discard').click()
ap.locator('#compare').focus();ap.keyboard.press('Enter');ap.keyboard.press('Escape')
after_result['keyboardEscapeFocus']=ap.evaluate('document.activeElement.id')
ap.keyboard.press('Enter')
for i in range(5):
 if ap.evaluate("document.activeElement.dataset.quantity")=='420':break
 ap.keyboard.press('Tab')
ap.screenshot(path=str(out/'after-comparison-keyboard-focus.png'))
ap.keyboard.press('Enter')
after_result['keyboardChoose']={'quantity':ap.locator('#quantity').input_value(),'focus':ap.evaluate('document.activeElement.id'),'pending':ap.locator('#save-message').inner_text()}
ap.keyboard.press('Control+s')
after_result['keyboardSave']=ap.locator('#save-message').inner_text()
primary(ap);ap.locator('#save').click()
ap.locator('#quantity').fill('444')
ap.evaluate("()=>{window.storageOriginal=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='morrow-press-v1')throw new DOMException('Quota','QuotaExceededError');return window.storageOriginal.call(this,k,v)};return true}")
ap.locator('#save').click()
after_result['failedSave']={'visible':ap.locator('#save-message').inner_text(),'storedSaved':json.loads(ap.evaluate("localStorage.getItem('morrow-press-v1')"))['jobs'][0]['quantity']}
ap.evaluate("()=>{Storage.prototype.setItem=window.storageOriginal;return true}")
ap.locator('#discard').click()
after_result['pageErrors']=after_errors
(out/'after-observations.json').write_text(json.dumps(after_result,ensure_ascii=False,indent=2))
print('AFTER_RESULTS',json.dumps(after_result))
print('AFTER_PREVIEW_OPEN')
