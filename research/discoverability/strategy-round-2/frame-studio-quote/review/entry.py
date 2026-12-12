from flow import *
with browser_start() as b:
    for site in list(sites)[1:]:
        with server(site) as url:
            p=use(b,390,844);p.goto(url);p.wait_for_timeout(300)
            print(site,'links',p.locator('a:visible').evaluate_all("a=>a.map(l=>[l.textContent.trim(),l.getAttribute('href')])"))
            if p.get_by_role('link',name=re.compile('繁中|繁體中文|中文')).count():tap(p.get_by_role('link',name=re.compile('繁中|繁體中文|中文')).first)
            p.wait_for_timeout(320)
            desc=p.locator('body').aria_snapshot()
            (REV/(site+'-zh.txt')).write_text(desc)
            print(desc[:970])
            if p.locator('#new-job').is_visible():
                tap(p.locator('#new-job')); print(p.locator('body').aria_snapshot()[-1100:])
            p.context.close()

