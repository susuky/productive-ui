from pathlib import Path
from datetime import datetime,timezone
import json
from playwright.sync_api import sync_playwright

root=Path.cwd()
out=root/'docs/reviews/v08/release-checks/current-13'
records=[]
sizes=[(1440,900),(390,640),(320,568)]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    for phase in ['before','after']:
        if phase=='after':
            f=root/'docs/cases/index.html';s=f.read_text()
            links='<div class="product-links-inline"><a id="full-size-link" href="products/atlas/after-phone.png" target="_blank" rel="noopener">Open image ↗</a><a id="report-link" href="training-atlas.md">Read the case ↗</a></div>'
            assert s.count(links)==1
            s=s.replace(links,'')
            s=s.replace('<summary>Conditions, revisions, and evidence</summary><div>','<summary>Conditions, revisions, and evidence</summary><div>'+links)
            f.write_text(s)
            f=root/'docs/cases/viewer.css';s=f.read_text()
            s+='\n/* The existing mode and viewport controls already identify the phone capture. */\n.product-method .product-links-inline{justify-content:flex-start;margin:0 0 16px;gap:24px}.product-method .product-links-inline a{display:inline-flex;align-items:center;min-height:44px}\n@media(max-width:700px){.product-heading{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0}.product-shots figcaption{display:none}}\n'
            f.write_text(s)
        for width,height in sizes:
            context=browser.new_context(viewport={'width':width,'height':height})
            page=context.new_page()
            for product in ['atlas','kanso']:
                page.goto('http://127.0.0.1:5840/cases/?case='+product,wait_until='networkidle')
                page.evaluate('document.fonts.ready')
                page.locator('#after-image').evaluate('el=>el.decode()')
                metrics=page.locator('#after-image').evaluate("""el=>{const r=el.getBoundingClientRect();return {top:r.top,bottom:r.bottom,width:r.width,visibleHeight:Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0)),overflow:document.documentElement.scrollWidth>innerWidth}}""")
                records.append({'phase':phase,'product':product,'viewport':[width,height],'view':page.locator('#view-select').input_value(),**metrics})
                if phase=='after':
                    page.screenshot(path=str(out/f'gallery-after-{product}-{width}.png'))
                    page.get_by_text('Conditions, revisions, and evidence',exact=True).click()
                    assert page.locator('#report-link').is_visible()
                    assert page.locator('#full-size-link').is_visible()
            context.close()
    page=browser.new_page(viewport={'width':390,'height':640})
    revision_checks=[]
    for product,view in [('atlas','today-16'),('atlas','diary-16'),('atlas','recovery-axis-16'),('kanso','read-card-14'),('kanso','deep-return-14'),('kanso','drawing-tools-14'),('kanso','object-actions-14'),('atlas','saved-workout-15')]:
        page.goto('http://127.0.0.1:5840/cases/?case='+product+'&view='+view,wait_until='networkidle')
        page.get_by_text('Conditions, revisions, and evidence',exact=True).click()
        text=page.locator('#revisions').inner_text()
        expected=('Original project baseline','Iteration record') if view=='saved-workout-15' else ('Before revision','After revision')
        passed=all(x in text for x in expected)
        revision_checks.append({'product':product,'view':view,'text':text,'passed':passed})
        assert passed
    browser.close()
comparisons=[]
for before in [r for r in records if r['phase']=='before']:
    after=next(r for r in records if r['phase']=='after' and r['product']==before['product'] and r['viewport']==before['viewport'])
    comparisons.append({'product':before['product'],'viewport':before['viewport'],'imageTopBefore':before['top'],'imageTopAfter':after['top'],'reclaimedHeight':before['top']-after['top'],'visibleBefore':before['visibleHeight'],'visibleAfter':after['visibleHeight']})
    assert not before['overflow'] and not after['overflow']
result={'observedAt':datetime.now(timezone.utc).isoformat(),'measurements':records,'comparisons':comparisons,'revisionChecks':revision_checks,'explanation':'The original eight revision checks read a closed details element. This follow-up opens the real disclosure before inspecting its visible text. The first attempt remains preserved.'}
(out/'gallery-layout-and-revisions.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'comparisons':comparisons,'revisionChecksPassed':len(revision_checks)},ensure_ascii=False))
