from pathlib import Path
import json,subprocess
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-181/canonical-native';W=R/'.artifacts/release-integration-181/canonical-native';E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)
O='http://127.0.0.1:24395';C='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';results=[];events=[]
def dump(name,data):(E/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def download(p,selector,name):
 with p.expect_download()as ev:p.locator(selector).click()
 out=E/name;ev.value.save_as(str(out));return out
def native_equal(kind,input,output):
 a=json.loads(input.read_text());b=json.loads(output.read_text());expected=dict(a);actual=dict(b)
 metadata=[]
 if kind=='stillwork':metadata=[{'path':'$.exportedAt','before':a.pop('exportedAt'),'after':b.pop('exportedAt')}]
 assert a==b
 raw=output.read_bytes()
 if metadata:raw=raw.replace(json.dumps(actual['exportedAt']).encode(),json.dumps(expected['exportedAt']).encode(),1)
 assert raw==input.read_bytes()
 return {'allObjectsEqual':True,'allBytesEqualAfterOnlyNaturalMetadata':True,'metadata':metadata,'input':str(input.relative_to(R)),'output':str(output.relative_to(R)),'bytes':output.stat().st_size}
def launch(pw,name):
 disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
 profile=W/('profile-'+name);context=pw.chromium.launch_persistent_context(str(profile),executable_path=C,headless=True,viewport={'width':1440,'height':900},accept_downloads=True);p=context.pages[0];p.set_default_timeout(12000);p.on('pageerror',lambda e:events.append({'name':name,'error':str(e)}));return context,p
with sync_playwright()as pw:
 c,p=launch(pw,'public')
 try:
  p.goto(O+'/work/',wait_until='networkidle');p.screenshot(path=str(E/'work-desktop.png'),full_page=True)
  entries=p.locator('.work-card').evaluate_all('(es)=>es.map(e=>({href:e.querySelector("a").getAttribute("href"),image:e.querySelector("img").getAttribute("src")}))');assert len(entries)==10
  p.set_viewport_size({'width':390,'height':844});p.screenshot(path=str(E/'work-phone.png'),full_page=True);assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.locator('a[href="../studies/plain-brief-bookshop/refinement-14/"]').click();assert '/refinement-14/'in p.url;assert p.get_by_role('button',name='書目管理',exact=True).is_visible()
  p.goto(O+'/studies/plain-brief-bookshop/',wait_until='networkidle');p.screenshot(path=str(E/'book-study-phone.png'),full_page=True);assert p.locator('a.primary[href="refinement-14/"]').is_visible();assert p.locator('a[href="packages/bookshop-refinement-13-offline.zip"]').count()==1
  results.append({'kind':'public','entries':entries,'book14NativeEntryOpened':True,'book13HistoryLinkRetained':True,'noPhoneOverflow':p.evaluate('document.documentElement.scrollWidth<=innerWidth')})
 finally:c.close()
 c,p=launch(pw,'stillwork51')
 try:
  original=R/'evidence/v08/ordinary-cold-172/stillwork-offline-stillwork-workspace-2026-12-07.json';p.goto(O+'/demo/?scene=inbox&mode=after',wait_until='networkidle')
  p.locator('.demo-options>summary').click()
  with p.expect_file_chooser()as fc:p.get_by_role('button',name='Import workspace',exact=True).click()
  fc.value.set_files(str(original));p.locator('#confirm-notes-import').click();p.get_by_role('button',name='Documents',exact=True).click();p.get_by_role('button',name='River listening exhibition — editorial and access plan').click()
  actual=p.locator('#note-body').input_value();expected=json.loads(original.read_text())['workspace']['noteDrafts'][0]['body'];assert actual==expected
  measure=p.locator('#note-body').evaluate('(e)=>({width:e.getBoundingClientRect().width,font:getComputedStyle(e).fontSize})');assert measure['width']==594
  p.screenshot(path=str(E/'stillwork51-canonical-desktop.png'));p.set_viewport_size({'width':390,'height':844});p.screenshot(path=str(E/'stillwork51-canonical-phone.png'))
  p.set_viewport_size({'width':1440,'height':900});p.locator('.demo-options>summary').click();out=download(p,'#export-workspace','stillwork51-native-export.json')
  result=native_equal('stillwork',original,out);result.update({'kind':'stillwork51','body':actual,'measure':measure});results.append(result)
 finally:c.close()
 c,p=launch(pw,'manri17')
 try:
  original=R/'evidence/v08/ordinary-cold-172/photography-offline-manri-Mira Lin—官網首頁橫幅、人物介紹、陶作流程與工作坊報名頁-2027-01.json'
  p.goto(O+'/studies/plain-brief-photography/',wait_until='networkidle');p.screenshot(path=str(E/'manri17-canonical-desktop.png'));p.set_viewport_size({'width':390,'height':844});p.screenshot(path=str(E/'manri17-canonical-phone.png'));p.set_viewport_size({'width':1440,'height':900})
  p.get_by_role('link',name='詢問草稿',exact=True).click();p.locator('summary[aria-label="移轉草稿"]').click()
  with p.expect_file_chooser()as fc:p.locator('#import-button').click()
  fc.value.set_files(str(original));p.wait_for_timeout(150);out=download(p,'#download-draft','manri17-native-export.json');result=native_equal('photography',original,out)
  p.goto(O+'/studies/plain-brief-photography/',wait_until='networkidle');p.locator('.gallery .photo-card').last.scroll_into_view_if_needed();p.locator('.about-photo').scroll_into_view_if_needed();p.get_by_role('link',name='詢問草稿',exact=True).click();p.locator('#summary-photo').scroll_into_view_if_needed();p.wait_for_timeout(200)
  images=p.locator('img').evaluate_all('(es)=>es.map(e=>({alt:e.alt,src:e.currentSrc||e.src,width:e.naturalWidth,height:e.naturalHeight}))')
  orig=json.loads((R/'evidence/v08/ordinary-cold-172/photography-original-media.json').read_text());from urllib.parse import urlsplit
  assert [{**x,'src':urlsplit(x['src']).path}for x in images]==[{**x,'src':urlsplit(x['src']).path}for x in orig['images']]
  assets=[]
  for i,x in enumerate(orig['assets']):
   res=c.request.get(O+urlsplit(x['url']).path);data=res.body();assert res.ok and data==Path(x['file']).read_bytes();file=E/('manri-original-'+str(i)+'.jpg');file.write_bytes(data);assets.append({'file':str(file.relative_to(R)),'bytes':len(data),'fullOriginalBytesEqual':True})
  result.update({'kind':'manri17','images':images,'assets':assets,'completeOriginalMetadataEqual':True,'scope':'Canonical path adaptation and complete original172 fixture; cold180 long free-text finding belongs to frozen17 and is being addressed in separate18.'});results.append(result)
 finally:c.close()
assert not events
dump('verification.json',{'passed':True,'results':results,'pageErrors':events,'profilesClosed':True})
print(json.dumps({'passed':True,'checks':[x['kind']for x in results],'pageErrors':events}))
