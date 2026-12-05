from pathlib import Path
from datetime import datetime, timezone
import json
repo=Path('/home/nvidia/ping/productive-ui')
h24raw=repo/'evidence/v08/home-24-followup'
h24inputs=json.loads((repo/'evidence/v08/ordinary-cold-22/original-inputs.json').read_text())['H']
h24import=repo/'evidence/v08/ordinary-cold-22/downloads/H-documents-actual.json'
if not h24import.exists():
    matches=list((repo/'evidence/v08/ordinary-cold-22').rglob('H-documents-actual.json'))
    assert len(matches)==1,matches
    h24import=matches[0]
h24payload=json.loads(h24import.read_text())
h24events=[]
h24contexts=[]
h24geometry=json.loads((h24raw/"attempt-01/geometry.json").read_text()) if globals().get("H24_SKIP_GEOMETRY") else []
def h24event(name,**data):
    value={'at':datetime.now(timezone.utc).isoformat(),'name':name,**data}
    h24events.append(value)
    with (h24raw/'operations.jsonl').open('a') as f:f.write(json.dumps(value,ensure_ascii=False)+'\n')
    print('H24',name,flush=True)
def h24menu(page):
    d=page.locator('.notes-data-menu')
    if d.get_attribute('open') is None:d.locator('summary').first.click()
def h24status(page):
    h24menu(page)
    value=page.locator('#save-state').inner_text()
    page.locator('.notes-data-menu>summary').click()
    return value
def h24importui(page,path):
    h24menu(page)
    with page.expect_file_chooser() as fc:page.locator('#import-notes').click()
    fc.value.set_files(str(path))
    page.locator('#notes-import-dialog button[value="import"]').click()
    page.wait_for_timeout(100)
def h24open(page,title):
    if page.locator('#back-notes').count() and page.locator('#back-notes').is_visible():
        page.locator('#back-notes').click()
    page.locator('.note-row').filter(has_text=title).first.click()
def h24read(page):
    return page.evaluate("JSON.parse(localStorage.getItem('productive-ui-demo-v1'))")
def h24fontscale(page):
    baseline=page.evaluate("""() => {
      const rows=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement).map((e,i)=>{const c=getComputedStyle(e);return {e,i,font:parseFloat(c.fontSize),line:c.lineHeight};});
      window.__h24Fonts=rows;
      for(const r of rows){r.e.style.fontSize=(r.font*2)+'px';if(r.line!=='normal'&&Number.isFinite(parseFloat(r.line)))r.e.style.lineHeight=(parseFloat(r.line)*2)+'px';}
      return rows.map(({i,font,line})=>({i,font,line}));
    }""")
    page.wait_for_timeout(80)
    after=page.evaluate("""() => window.__h24Fonts.map(r=>{const c=getComputedStyle(r.e);return {i:r.i,tag:r.e.tagName,id:r.e.id,connected:r.e.isConnected,beforeFont:r.font,afterFont:parseFloat(c.fontSize),beforeLine:r.line,afterLine:c.lineHeight};})""")
    failures=[r for r in after if not r['connected'] or abs(r['afterFont']-r['beforeFont']*2)>.03 or (r['beforeLine']!='normal' and abs(float(r['afterLine'].removesuffix('px'))-float(r['beforeLine'].removesuffix('px'))*2)>.04)]
    assert not failures,failures[:8]
    return after
def h24geometryof(page):
    return page.evaluate("""() => ({viewport:{width:innerWidth,height:innerHeight},overflow:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth,regions:Object.fromEntries(['.demo-bar','.workspace-heading','.document-tools','.document-content','#note-title','#note-body','#back-notes','#undo-edit','#save-note'].map(s=>{const e=document.querySelector(s);if(!e)return[s,null];const r=e.getBoundingClientRect();return[s,{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,visible:!!e.getClientRects().length}]}))})""")
for version in ['before','after']:
    ctx=pui_browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1,accept_downloads=True)
    h24contexts.append(ctx);page=ctx.new_page()
    errors=[];page.on('pageerror',lambda error,errors=errors:errors.append(str(error)))
    page.goto('http://127.0.0.1:6360/'+version+'/demo/?scene=editor&mode=after')
    page.evaluate("navigator.serviceWorker.ready")
    h24event(version+'-fresh-context',storage=page.evaluate('Object.keys(localStorage)'))
    h24importui(page,h24import)
    observed=h24read(page)
    assert observed['notes']==h24payload['notes']
    h24event(version+'-visible-import',records=len(observed['notes']),notes=observed['notes'])
    for width,height in ([] if globals().get('H24_SKIP_GEOMETRY') else [(1440,900),(1024,768),(390,844),(320,568),(390,420)]):
      for scale in [1,2]:
        page.set_viewport_size({'width':width,'height':height})
        page.reload()
        h24open(page,h24inputs['title'])
        if scale==2:
            fonts=h24fontscale(page)
            (h24raw/f'{version}-{width}x{height}-2x-fonts.json').write_text(json.dumps(fonts,ensure_ascii=False,indent=2)+'\n')
        geometry=h24geometryof(page)
        geometry.update({'version':version,'scale':scale})
        h24geometry.append(geometry)
        assert geometry['overflow']==0,geometry
        assert page.locator('#note-title').input_value()==h24inputs['title']
        assert page.locator('#note-body').input_value()==h24inputs['body']
        page.screenshot(path=str(h24raw/f'{version}-{width}x{height}-{scale}x-top.png'))
        if (width,height)==(390,420):
            area=page.locator('#note-body');area.focus();area.press('Control+End')
            page.screenshot(path=str(h24raw/f'{version}-{width}x{height}-{scale}x-tail.png'))
            assert page.locator('#save-note').is_visible()
            page.locator('#save-note').click()
            h24menu(page)
            page.screenshot(path=str(h24raw/f'{version}-{width}x{height}-{scale}x-actions.png'))
            page.locator('.notes-data-menu>summary').click()
    page.set_viewport_size({'width':1440,'height':900});page.reload()
    page.locator('#new-note').click()
    drafttitle=h24inputs['title']+' / 尚未儲存的剪輯備忘'
    draftbody=h24inputs['body']+'\n\n這一段仍在編輯，尚未按下儲存。重載後要從同一段接著寫。'
    page.locator('#note-title').fill(drafttitle);page.locator('#note-body').fill(draftbody)
    page.screenshot(path=str(h24raw/f'{version}-unsaved-before-reload.png'))
    page.locator('[data-scene="inbox"]:visible').first.click()
    page.locator('#reply-text').fill(h24inputs['reply'])
    page.locator('[data-scene="editor"]:visible').first.click()
    assert page.locator('.note-row').filter(has_text=drafttitle).count()==1
    page.reload()
    restored=page.locator('.note-row').filter(has_text=drafttitle).count()==1
    h24event(version+'-unsaved-reload',restored=restored,storage=h24read(page))
    assert restored==(version=='after')
    if version=='after':
        h24open(page,drafttitle)
        assert page.locator('#note-title').input_value()==drafttitle and page.locator('#note-body').input_value()==draftbody
        assert h24status(page)=='Unsaved changes'
        page.locator('#undo-edit').click()
        assert page.locator('#note-title').input_value()=='Untitled' and page.locator('#note-body').input_value()==''
        page.locator('#note-title').fill(drafttitle);page.locator('#note-body').fill(draftbody)
        h24event('after-restored-new-draft-undo',result='blank new document; original authored content re-entered')
        original=h24payload['notes'][-1]
        h24open(page,original['title'])
        changed=original['body']+'\n\n另存這一份文件，保留另一份尚未完成的草稿。'
        page.locator('#note-body').fill(changed);page.locator('#save-note').click()
        page.reload();h24open(page,drafttitle)
        assert page.locator('#note-body').input_value()==draftbody and h24status(page)=='Unsaved changes'
        saved=h24read(page)
        assert next(n for n in saved['notes'] if n['id']==original['id'])['body']==changed
        h24event('after-save-other-keeps-draft',notes=saved['notes'],drafts=saved['noteDrafts'])
        ctx.set_offline(True)
        offlinebody=draftbody+'\n\n離線追加：週一 10:30 完成聲音核對。'
        page.locator('#note-body').fill(offlinebody)
        page.reload();h24open(page,drafttitle)
        assert page.locator('#note-body').input_value()==offlinebody
        page.locator('#save-note').click()
        page.reload();h24open(page,drafttitle)
        assert page.locator('#note-body').input_value()==offlinebody and h24status(page)=='Saved'
        h24event('after-offline-reload-save',storage=h24read(page))
        ctx.set_offline(False)
        h24open(page,original['title'])
        page.locator('#note-body').fill(changed+'\n\n這一行用來驗證重載後回到已儲存版本。')
        page.reload();h24open(page,original['title'])
        assert h24status(page)=='Unsaved changes'
        page.locator('#undo-edit').click()
        assert page.locator('#note-body').input_value()==changed
        assert h24status(page)=='Saved'
        h24event('after-restored-existing-undo',body=page.locator('#note-body').input_value())
        h24menu(page)
        with page.expect_download() as got:page.locator('#export-notes').click()
        download=h24raw/'H24-actual-download.json';got.value.save_as(str(download))
        finalpayload=json.loads(download.read_text())
        fresh=pui_browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,accept_downloads=True)
        h24contexts.append(fresh);newpage=fresh.new_page()
        newpage.goto('http://127.0.0.1:6360/after/demo/?scene=editor&mode=after')
        assert newpage.evaluate('Object.keys(localStorage)')==[]
        h24importui(newpage,download)
        assert h24read(newpage)['notes']==finalpayload['notes']
        h24open(newpage,drafttitle)
        assert newpage.locator('#note-body').input_value()==offlinebody
        h24event('after-fresh-visible-import',count=len(finalpayload['notes']),notes=h24read(newpage)['notes'])
        newpage.screenshot(path=str(h24raw/'after-fresh-import.png'))
    assert not errors,errors
(h24raw/'geometry.json').write_text(json.dumps(h24geometry,ensure_ascii=False,indent=2)+'\n')
(h24raw/'verification.json').write_text(json.dumps({'completedAt':datetime.now(timezone.utc).isoformat(),'operations':h24events,'geometryStates':len(h24geometry),'exactFontFailures':0,'pageErrors':[]},ensure_ascii=False,indent=2)+'\n')
for ctx in h24contexts:ctx.close()
print(json.dumps({'home24Verification':'passed','geometryStates':len(h24geometry),'operations':len(h24events),'contextsClosed':len(h24contexts)},ensure_ascii=False),flush=True)
