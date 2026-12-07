from pathlib import Path
import json,base64
original_svg='''<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000"><rect width="1600" height="1000" fill="#efe7d5"/><rect x="100" y="86" width="1400" height="830" fill="#b6c3b1"/><path d="M100 500Q330 110 617 360T1200 290T1500 470V916H100" fill="#6d8c78"/><path d="M100 650Q230 400 510 580T950 470T1500 580V916H100" fill="#3f665a"/><path d="M100 730Q370 690 620 750T1500 681V916H100" fill="#c5b28c"/><path d="M100 814Q440 777 785 840T1500 775V916H100" fill="#d4c7a8"/><g fill="#e1c99b"><circle cx="1180" cy="230" r="72"/><path d="M410 675h420v133H410z"/></g><g stroke="#4e4a35" stroke-width="10" fill="none"><path d="M420 670V267Q620 102 820 267V670M620 180V806M420 440H820M420 664H820"/></g><g fill="#2a513f"><path d="M240 800Q87 519 230 361Q318 597 240 800M260 810Q440 622 354 501Q229 674 260 810M1110 872Q965 590 1091 490Q1178 638 1110 872M1140 872Q1313 693 1237 577Q1110 738 1140 872"/></g><g fill="#bc7452"><circle cx="247" cy="578" r="26"/><circle cx="293" cy="650" r="23"/><circle cx="1073" cy="670" r="31"/><circle cx="1178" cy="729" r="23"/></g><path d="M1030 953h360" stroke="#71806a" stroke-width="2"/></svg>'''
(E/'original-garden.svg').write_text(original_svg)
op=browser.new_page();op.set_viewport_size({'width':1600,'height':1000});op.goto('data:text/html,<style>html,body{margin:0}</style>'+original_svg);op.screenshot(path=str(E/'original-garden.png'));op.close()
original={
'title':'祖母的花園：台南老屋窗邊的午後（2026 限量版畫 No. 08／50）',
'customer':'李若晴 Camille Lin',
'phone':'+886 912 345 678／LINE: camille.lin',
'width':'45.5','height':'61.2','frame':'wood','glass':'low','due':'2026-12-21',
'notes':'\n\n原作上緣保留 1.8 cm 白邊，左下角「No. 08／50」與鉛筆簽名都要完整露出。\n客人希望在暖色木框與霧銀鋁框之間比較；先提供低反光玻璃報價，再確認客廳窗邊實際光線。作品紙張有輕微起伏，請使用可逆的固定方式，背板留乾燥空間。\n取件時由李若晴本人到店，手機末三碼 678。包裝以無酸紙護角，正面另覆乾淨保護紙，外層加牛皮紙；不在作品本體貼膠帶。\n客人確認文字：「請維持原紙色 & 完整邊緣，不裁切。」\n完成前請先傳正面、側面與背面的照片給客人，照片名稱保留作品名稱。若交期提早，先詢問可取件時間。\n'
}
(E/'original-input.json').write_text(json.dumps(original,ensure_ascii=False,indent=2))
page.set_viewport_size({'width':1440,'height':1000});page.get_by_role('button',name='＋ 新接一件').click()
for key in ['title','customer','phone','width','height','due']:
 page.locator('#'+key).fill(original[key])
page.locator('#frame').select_option(original['frame']);page.locator('#glass').select_option(original['glass'])
page.locator('.notes summary').click();page.locator('#notes').fill(original['notes'])
page.locator('#photo-file').set_input_files(str(E/'original-garden.png'));page.wait_for_function("document.querySelector('#photo-label').textContent==='original-garden.png'")
page.locator('#save-job').click();page.wait_for_function("document.querySelector('#save-feedback').textContent==='已儲存在本機'")
assert page.locator('#total').inner_text()=='1,792'
job_id=page.url.split('#job=')[1];print('AUTHORED_ID',job_id)
(E/'authored-job-id.txt').write_text(job_id)
page.screenshot(path=str(E/'first-authored-desktop.jpg'),quality=90,animations='disabled')
first_low=page.locator('#total').inner_text()
page.locator('#glass').select_option('standard');first_standard=page.locator('#total').inner_text()
page.locator('#glass').select_option('low')
page.locator('#frame').select_option('aluminum');first_aluminum=page.locator('#total').inner_text()
page.locator('#frame').select_option('wood')
page.locator('#save-job').click();page.wait_for_function("document.querySelector('#save-feedback').textContent==='已儲存在本機'")
with page.expect_download() as event:page.locator('#quote-download').click()
quote_download=event.value;quote_download.save_as(str(E/'first-authored-quote.html'))
page.locator('#notes').fill(original['notes']+'現場補記：右上角紙張已有輕微壓痕，原圖已拍下。')
page.wait_for_function("document.querySelector('#save-feedback').textContent.includes('草稿已保留')")
page.reload(wait_until='networkidle');page.wait_for_selector('#notes')
assert page.locator('#notes').input_value()==original['notes']+'現場補記：右上角紙張已有輕微壓痕，原圖已拍下。'
assert page.locator('#title').input_value()==original['title']
page.locator('#save-job').click();page.wait_for_function("document.querySelector('#save-feedback').textContent==='已儲存在本機'")
page.set_viewport_size({'width':390,'height':844});page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(E/'first-authored-phone.jpg'),quality=90,animations='disabled')
page.locator('#glass').scroll_into_view_if_needed();page.screenshot(path=str(E/'first-phone-quote-controls.jpg'),quality=90,animations='disabled')
page.locator('#photo-preview').click();page.screenshot(path=str(E/'first-original-viewer-phone.jpg'),quality=90,animations='disabled');page.get_by_role('button',name='100%',exact=True).click();page.get_by_role('button',name='適合畫面',exact=True).click()
with page.expect_download() as event:page.get_by_role('button',name='下載原圖',exact=True).click()
event.value.save_as(str(E/'first-original-download.png'))
assert (E/'first-original-download.png').read_bytes()==(E/'original-garden.png').read_bytes()
page.get_by_role('button',name='關閉原圖').click()
result={'created_id':job_id,'original_input':'original-input.json','original_media':'original-garden.png','prices':{'wood_low':first_low,'wood_standard':first_standard,'aluminum_low':first_aluminum},'draft_reload_full_text_equal':True,'original_download_bytes_equal':True,'quote_file':'first-authored-quote.html','observation':'Comparing four material options requires switching the select and remembering each price. On phone, customer/contact/stage fields take the first 290 px before the image and the quote controls require a scroll. Selecting an existing record focuses its title immediately.'}
(E/'first-journey.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('FIRST_JOURNEY_DONE',json.dumps(result,ensure_ascii=False))
