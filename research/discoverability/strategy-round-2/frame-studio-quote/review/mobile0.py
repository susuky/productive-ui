from start import *
with browser_start() as b, server('original') as url:
    page=use(b,320,568);page.goto(url);page.wait_for_timeout(300)
    print(page.locator('body').aria_snapshot()[:900]);page.get_by_role('button',name='新接一件').click()
    print(page.locator('body').aria_snapshot());print(page.locator('input[type=file]').evaluate_all('els=>els.map(el=>[el.id,el.accept])'))

