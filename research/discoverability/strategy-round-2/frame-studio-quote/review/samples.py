from flow import *
with browser_start() as b:
    for site in list(sites)[1:]:
        with server(site) as url:
            p=use(b,390,844);p.goto(url);p.wait_for_timeout(300)
            if site!="U04":
                tap(p.locator("a[href='quote/']").first)
                p.wait_for_timeout(350)
            print(site,p.url)
            print(p.locator('body').aria_snapshot()[:3100])
            print(p.locator('a:visible').evaluate_all("a=>a.map(l=>[l.textContent.trim().slice(0,40),(l.getAttribute('href')||'').slice(0,150),l.hasAttribute('download')])"))
            p.context.close()
