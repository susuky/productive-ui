from start import *
with browser_start() as b, server('original') as url:
    page=use(b,1440,900); page.goto(url); page.get_by_text("新接一件").click()
    page.locator('summary').filter(has_text='計價明細').first.click()
    detail(page,'new-original')
    print(page.locator('input,select,textarea').evaluate_all("els=>els.map(el=>[el.type,el.name,el.value])"))
    page.get_by_role('button',name='資料與設定').click()
    print(page.locator("body").aria_snapshot()[-1550:])
    print([f.name for f in (ROOT/'original/productive-ui/studies/frame-studio/assets').iterdir()])

