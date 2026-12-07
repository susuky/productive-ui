from pathlib import Path
from datetime import datetime, timezone
import json
from playwright.sync_api import sync_playwright
R = Path('/home/nvidia/ping/productive-ui')
E = R / 'evidence/v08/release-checks/integration-190'
N = E / 'public-entries'
N.mkdir(exist_ok=True)
observations = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome', headless=True, args=['--no-sandbox'])
    try:
        for route in ['compare', 'evidence']:
            for width in [1440, 390]:
                context = browser.new_context(java_script_enabled=False, viewport={'width': width, 'height': 900 if width == 1440 else 844})
                try:
                    page = context.new_page()
                    response = page.goto('http://127.0.0.1:19544/' + route + '/', wait_until='networkidle')
                    body = page.locator('body').inner_text()
                    schema = json.loads(page.locator('script[type="application/ld+json"]').text_content())
                    assert response.status == 200
                    assert all(x in body for x in ['472', '87/100', '62.5/100', 'Training Atlas 190'])
                    assert any('integration-190/README.md' in x for x in schema['citation'])
                    assert any('morrow-cold-194/phase1-sealed.md' in x for x in schema['citation'])
                    page.locator('#current-reviews').scroll_into_view_if_needed()
                    geometry = page.evaluate('({viewport:document.documentElement.clientWidth,width:document.documentElement.scrollWidth,body:document.body.scrollWidth})')
                    assert geometry['width'] <= geometry['viewport'] + 1 and geometry['body'] <= geometry['viewport'] + 1, geometry
                    shot = N / (route + '-' + str(width) + '.png')
                    page.screenshot(path=str(shot))
                    observations.append({'path': route, 'viewport': width, 'status': response.status, 'javaScriptEnabled': False, 'newDataAndSealedScoresVisible': True, 'newPrimaryCitationsPresent': True, 'geometry': geometry, 'screenshot': str(shot.relative_to(R))})
                finally:
                    context.close()
    finally:
        browser.close()
result = {'at': datetime.now(timezone.utc).isoformat(), 'complete': True, 'cases': observations, 'ownedBrowserClosed': True}
(N / 'verification.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result), flush=True)
