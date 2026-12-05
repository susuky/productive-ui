from pathlib import Path
from datetime import datetime,timezone
import json
repo=Path('/home/nvidia/ping/productive-ui')
private=repo/'.artifacts/google25-observation';private.mkdir(exist_ok=True)
url='https://www.google.com/search?q=productive-ui&hl=en&gl=tw&pws=0'
context=pui_browser.new_context(viewport={'width':1440,'height':1000},locale='en-US')
record={'observedAt':datetime.now(timezone.utc).isoformat(),'query':'productive-ui','quoted':False,'engine':'Google Web Search','requestUrl':url,'requestedLanguage':'en','requestedCountry':'tw','personalizationParameter':'pws=0','method':'Actual Chromium page navigation in a fresh signed-out context; no CAPTCHA interaction.','viewport':{'width':1440,'height':1000},'rank':None,'firstOrganicCriterionMet':False}
try:
 page=context.new_page();response=page.goto(url,wait_until='domcontentloaded',timeout=30000)
 record['httpStatus']=response.status if response else None
 page.locator('body').wait_for()
 body=page.locator('body').inner_text()
 (private/'body.txt').write_text(body);(private/'page.html').write_text(page.content())
 page.screenshot(path=str(private/'page.png'),full_page=True)
 challenge='/sorry/' in page.url or 'unusual traffic' in body.lower() or 'not a robot' in body.lower()
 record['resultState']='traffic-verification' if challenge else 'result-page-needs-organic-inspection'
 record['finalOriginAndPath']=page.url.split('?',1)[0]
 if challenge:
  record['observation']='Google displayed its traffic verification page. No organic results or rank were observed.'
 else:
  candidates=page.locator('h3').evaluate_all("els=>els.map(el=>({title:el.textContent,url:el.closest('a')?.href||'',visible:!!(el.getBoundingClientRect().width&&el.getBoundingClientRect().height)}))")
  record['headingCandidates']=candidates
  record['observation']='Visible result headings retained for manual organic-result classification.'
except Exception as exc:
 record['resultState']='navigation-error';record['error']=str(exc)
finally:
 context.close();record['contextClosed']=True
target=repo/'docs/discoverability/published/google-ui-followup-20261205-25.json'
assert not target.exists();target.write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print('GOOGLE25_OBSERVATION',json.dumps(record,ensure_ascii=False))
