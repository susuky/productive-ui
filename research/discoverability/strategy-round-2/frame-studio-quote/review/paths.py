from flow import *
with browser_start() as b:
    for site in list(sites)[1:]:
        with server(site) as url:
            p=use(b,320,568);p.goto(url);p.wait_for_timeout(300)
            tap(p.get_by_text("繁中",exact=True).first)
            p.wait_for_timeout(280)
            if site=="U04":
                print(p.locator("body").aria_snapshot()[:2450])
                print(p.locator('input,select').evaluate_all('els=>els.map(e=>[e.id,e.name,e.value,e.nodeName,e.options?[...e.options].map(o=>o.value):""])'))
            print(site,p.locator('button:visible').evaluate_all('els=>els.map(e=>[e.id,e.getAttribute("aria-label")||e.textContent.trim().slice(0,18)])'))
            if btn(p,"資料與設定").is_visible():tap(btn(p,'資料與設定'));print(p.locator("body").aria_snapshot()[-420:])
            p.context.close()
