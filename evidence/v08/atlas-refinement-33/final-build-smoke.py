import json
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path('/home/nvidia/ping/productive-ui')
evidence=base/'evidence/v08/atlas-refinement-33'
credential=json.loads((base/'.artifacts/atlas-refinement-33/verified-runtime/local-development-access.json').read_text())
def record(name,value): (evidence/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
exec((base/'.artifacts/atlas-refinement-33/native-evidence.py').read_text(),globals())
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context(viewport={'width':390,'height':844})
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    def login(account):
        page.goto('http://127.0.0.1:19211')
        page.get_by_role('textbox',name='帳號').fill(account)
        page.get_by_label('密碼',exact=False).fill(credential['accessCode'])
        page.get_by_role('button',name='登入',exact=True).click()
        page.wait_for_timeout(900)
    login('final.smoke.33')
    assert page.get_by_role('button',name='開始訓練',exact=True).count()==1
    assert not native_rows(page)
    page.screenshot(path=str(evidence/'final-build-empty-phone.png'))
    context.close()
    context=browser.new_context(viewport={'width':390,'height':844})
    page=context.new_page()
    page.on('pageerror',lambda error: errors.append(str(error)))
    login('cedar.restore.33')
    original=json.loads((evidence/'native-verified-after-complete-records.json').read_text())
    current=native_rows(page)
    key=lambda rows:{(row['kind'],row['id']):row for row in rows}
    assert key(current)==key(original)
    session=next(row for row in current if row['kind']=='sessions')
    page.goto('http://127.0.0.1:19211/#/train?session='+session['id'])
    page.wait_for_timeout(300)
    assert page.get_by_role('button',name='編輯第 3 組',exact=True).is_visible()
    page.screenshot(path=str(evidence/'final-build-restored-session-phone.png'))
    page.goto('http://127.0.0.1:19211/#/nutrition')
    page.wait_for_timeout(300)
    page.evaluate('scrollTo(0,0)')
    rect=page.locator('.nutrition-diary-row strong').bounding_box()
    assert rect and rect['y']+rect['height']<779
    page.screenshot(path=str(evidence/'final-build-meal-phone.png'))
    record('final-build-fresh-login',{'account':'cedar.restore.33','fullNativeRowsEqualVerifiedExport':True,'recordCount':len(current),'mealTitleRect':rect,'errors':errors})
    assert not errors
    browser.close()
print('Final browser build: empty primary path, fresh login with all restored native rows, three recorded sets and initial-viewport meal passed.')
