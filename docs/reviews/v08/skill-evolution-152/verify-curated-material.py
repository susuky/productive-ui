from pathlib import Path
from datetime import datetime, timezone
import ast, json, shutil, subprocess, sys
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/skill-evolution-152'
E=R/'evidence/v08/skill-evolution-152'
P=D/'material-proof'
P.mkdir(exist_ok=True)
def save(path, value): path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
before=json.loads((E/'attribution-before-materialize.json').read_text())
after=json.loads((E/'brand/ATTRIBUTION.json').read_text())
assert before['assets']==after['assets']
assert len(after['assets'])==1
asset=after['assets'][0]
focused=json.loads((E/'pottery-curated-focused.json').read_text())
default=json.loads((E/'coffee-default-sources.json').read_text())
empty=json.loads((E/'no-match-sources.json').read_text())
assert len(focused['results'])==1 and focused['results'][0]['matched_terms']==['hands','pottery','warm']
assert not focused['unmatched_terms'] and not focused['unresolved_collection_titles']
assert len(default['results'])==2 and not any(x['missing_provenance'] for x in default['results'])
assert empty['results']==[] and empty['unmatched_terms']==['unlistedsubject152']
assert asset['curation']==focused['results'][0]['curation']
assert asset['provider_metadata']==focused['results'][0]['provider_metadata']
assert asset['creator']=='Kritzolina' and asset['license']=='CC BY-SA 4.0'
differences=[{'path':key,'beforePresent':key in before,'before':before.get(key),'afterPresent':key in after,'after':after.get(key)}
             for key in sorted(set(before)|set(after)) if before.get(key)!=after.get(key)]
save(E/'attribution-raw-differences.json',differences)
assert [x['path'] for x in differences]==['material','style']
for path in (E/'brand').iterdir():
    if path.is_file(): shutil.copy2(path,P/path.name)
assert (P/asset['local_file']).read_bytes()==(E/'brand'/asset['local_file']).read_bytes()
(P/'index.html').write_text("""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>陶藝照片裁切 — Productive UI material study</title><link rel="stylesheet" href="brand.css">
<style>*{box-sizing:border-box}body{margin:0;background:var(--color-background);color:var(--color-text);font-family:var(--type-body);line-height:1.6}main{max-width:1160px;margin:auto;padding:clamp(20px,4vw,64px)}header{display:flex;align-items:baseline;justify-content:space-between;gap:24px;border-bottom:1px solid var(--color-border);margin-bottom:32px}h1{font-family:var(--type-display);font-weight:400;font-size:clamp(28px,4vw,48px);margin:0 0 12px}header a{color:inherit;white-space:nowrap}figure{margin:0}img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;object-position:52% 54%;border-radius:4px}figcaption{font-size:14px;margin-top:16px;max-width:80ch}figcaption a{color:inherit;text-underline-offset:3px}a:focus-visible{outline:3px solid var(--color-accent);outline-offset:4px}@media(max-width:600px){header{margin-bottom:20px}img{aspect-ratio:4/5;object-position:52% 54%}}</style></head>
<body><main><header><h1>手與土之間</h1><a href="https://commons.wikimedia.org/wiki/File:Pottery_at_the_Chokhi_Dhani_Resort_Panchkula_32.jpg">查看原圖 ↗</a></header>
<figure><img src="commons-140046036.jpg" width="960" height="640" alt="陶藝師雙手在轉動的陶輪上塑出一只小陶壺。">
<figcaption>Photo: <a href="https://commons.wikimedia.org/wiki/User:Kritzolina">Kritzolina</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a> · Chokhi Dhani Resort, Panchkula. The original downloaded image is unchanged; this page displays a responsive CSS crop. Curated metadata: <a href="https://github.com/Nutlope/hallmark">Hallmark</a>, MIT.</figcaption></figure></main></body></html>
""")
observations=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
    for width,height in [(1440,960),(390,844)]:
        context=browser.new_context(viewport={'width':width,'height':height})
        context.set_offline(True)
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto((P/'index.html').as_uri(),wait_until='load')
        page.locator('img').evaluate('(image)=>image.decode()')
        result=page.evaluate("""()=>{const image=document.querySelector('img');const box=image.getBoundingClientRect();return {url:location.href,online:navigator.onLine,naturalWidth:image.naturalWidth,naturalHeight:image.naturalHeight,display:{x:box.x,y:box.y,width:box.width,height:box.height},objectFit:getComputedStyle(image).objectFit,objectPosition:getComputedStyle(image).objectPosition,overflow:document.documentElement.scrollWidth>innerWidth,credit:document.querySelector('figcaption').innerText,links:[...document.querySelectorAll('a')].map(a=>({text:a.innerText,href:a.href}))}}""")
        result.update(viewport={'width':width,'height':height},pageErrors=errors)
        assert not result['online'] and not result['overflow'] and not errors
        assert result['naturalWidth']==960 and result['naturalHeight']==640
        assert abs(result['display']['width']/result['display']['height']-(1.5 if width>600 else 0.8))<0.001
        page.screenshot(path=str(E/f'material-{width}.jpg'),type='jpeg',quality=88,full_page=True)
        observations.append(result)
        context.close()
    browser.close()
ast.parse((R/'skills/productive-ui/scripts/design-catalog.py').read_text())
save(E/'validation.json',{'at':datetime.now(timezone.utc).isoformat(),'pass':True,
    'commands':{'focusedSearch':0,'emptySearch':0,'defaultSearch':0,'acquire':0,'materialize':0},
    'download':{'bytes':(P/asset['local_file']).stat().st_size,'dimensions':[960,640]},
    'fullAssetRecordsEqualAfterMaterialize':True,'curationEqual':True,'liveProviderMetadataEqual':True,
    'rawAttributionDifferences':differences,'offlineFirstNavigation':observations,
    'initialPartialMatchesPreserved':str((E/'pottery-curated-sources.json').relative_to(R)),
    'skillEntryChanged':False})
print('CURATED152_END_TO_END_PASS',len(observations),asset['bytes'],flush=True)
