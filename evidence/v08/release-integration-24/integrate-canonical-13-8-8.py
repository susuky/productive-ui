from pathlib import Path
from datetime import datetime, timezone
import json,re,shutil,subprocess
repo=Path('/home/nvidia/ping/productive-ui')
raw=repo/'evidence/v08/release-integration-24'
candidate=repo/'docs/studies/current-input/new-product/refinement-13/app'
canonical=repo/'docs/apps/coffee-notes'
source_download=repo/'evidence/v08/ordinary-cold-23/downloads/a-original-aftertaste-2026-12-05.json'
ctx=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,service_workers='allow')
page=ctx.new_page()
page.goto('http://127.0.0.1:5840/apps/coffee-notes/',wait_until='networkidle')
page.locator('#dataMenu summary').click()
with page.expect_file_chooser() as chooser:
    page.locator('#importNotes').click()
chooser.value.set_files(str(source_download))
page.get_by_text('已匯入 1 杯筆記。',exact=False).wait_for()
def canonical_download(name):
    if not page.locator('#dataMenu').evaluate('(e)=>e.open'):page.locator('#dataMenu summary').click()
    with page.expect_download() as event:page.locator('#exportNotes').click()
    path=raw/name
    event.value.save_as(str(path))
    return json.loads(path.read_text())
before=canonical_download('canonical-coffee-before-native.json')
assert before['notes']==json.loads(source_download.read_text())['notes']
page.screenshot(path=str(raw/'canonical-coffee-before.png'))
for name in ['index.html','app.js','styles.css','sw.js','mark.svg']:
    dest=raw/'canonical-coffee-before'/name
    dest.parent.mkdir(parents=True,exist_ok=True)
    assert not dest.exists()
    shutil.copy2(canonical/name,dest)
old=(canonical/'index.html').read_text()
head=old.split('</head>',1)[0]
head,count=re.subn(r'href="(?:\./)?styles\.css(?:\?[^"]*)?"','href="./styles.css?v=refinement13"',head)
assert count==1
body=(candidate/'index.html').read_text().split('</head>',1)[1]
body,count=re.subn(r'src="(?:\./)?app\.js(?:\?[^"]*)?"','src="./app.js?v=refinement13"',body)
assert count==1
(canonical/'index.html').write_text(head+'</head>'+body)
for name in ['app.js','styles.css','sw.js','mark.svg']:shutil.copy2(candidate/name,canonical/name)
syntax=subprocess.run(['node','--check',str(canonical/'app.js')],capture_output=True,text=True)
assert syntax.returncode==0,syntax.stderr
page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;await r.update();}")
page.wait_for_timeout(1000)
page.reload(wait_until='networkidle')
page.wait_for_function("()=>document.querySelector('link[href*=styles]').href.includes('refinement13')")
after=canonical_download('canonical-coffee-after-native.json')
assert after['notes']==before['notes']
page.screenshot(path=str(raw/'canonical-coffee-after.png'))
ctx.set_offline(True)
page.reload(wait_until='domcontentloaded')
offline=canonical_download('canonical-coffee-offline-native.json')
assert offline['notes']==before['notes']
page.screenshot(path=str(raw/'canonical-coffee-offline.png'))
ctx.close()
p=repo/'docs/studies/current-input/index.html'
shutil.copy2(p,raw/'current-input-before.html')
text=p.read_text()
replacements=[('new-product/refinement-12/','new-product/refinement-13/'),('plain-brief-pottery/refinement-7/','plain-brief-pottery/refinement-8/'),('plain-brief-gear/refinement-6/','plain-brief-gear/refinement-8/')]
counts={}
for a,b in replacements:
    counts[a]=text.count(a)
    text=text.replace(a,b)
assert all(counts.values()),counts
p.write_text(text)
record={'integratedAt':datetime.now(timezone.utc).isoformat(),'canonicalCoffee':'docs/apps/coffee-notes/','source':'refinement-13','pottery':'refinement-8','equipment':'refinement-8','nativeInput':str(source_download.relative_to(repo)),'actualNoteCount':len(before['notes']),'sameExistingContext':True,'nativeBeforeAfterAllFieldsExact':after['notes']==before['notes'],'offlineReloadNativeAllFieldsExact':offline['notes']==before['notes'],'originalCanonicalAndSocialMetadataRetained':True,'syntaxExitCode':syntax.returncode,'replacementCounts':counts,'contextClosed':True,'originalScores':'unchanged','candidateScores':'Independent review pending'}
(raw/'ordinary-integration.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print('CANONICAL13_INTEGRATED',json.dumps(record,ensure_ascii=False))
