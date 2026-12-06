from pathlib import Path
from datetime import datetime, timezone
import argparse
import json
import math
import subprocess
import traceback
from playwright.sync_api import sync_playwright

ROOT = Path.cwd()
ART = ROOT / '.artifacts/manri-refinement-60'
EV = ROOT / 'evidence/v08/manri-refinement-60'
BROWSER = '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
BASE = 'http://127.0.0.1:19544/studies/plain-brief-photography/'
KEY = 'manri.inquiry.v1'
FIELDS = ['service','people','month','date','timing','location','purpose','notes','name','contact']
TIMES = {'updatedAt','savedAt'}

parser=argparse.ArgumentParser()
parser.add_argument('--run-label',default='attempt1')
args=parser.parse_args()
RUN=EV/args.run_label
PROFILES=ART/args.run_label
if RUN.exists() or PROFILES.exists():
    raise RuntimeError('Use a new run label; existing evidence is retained.')
RUN.mkdir(parents=True)
PROFILES.mkdir(parents=True)
original=json.loads((EV/'original-native-source.json').read_text())
authored=json.loads((EV/'authored-originals.json').read_text())['manri']
assert original['notes']==authored['body'].replace(authored['selection'],authored['replacement'])
assert len(original)==14
report={'startedAt':datetime.now(timezone.utc).isoformat(),'method':'Actual persistent Chromium, UI filechooser import, real downloads and clipboard, then complete browser closure and offline first navigation. No storage seeding.','originalNativeFields':list(original),'originalNative':original,'nativeTimestampBehavior':'updatedAt changes on save; savedAt changes on manual save, import and download. Every difference is retained.','comparisons':{},'variants':{},'closures':[],'pageErrors':[],'events':[]}
contexts=[]
phase='start'
pw=None

def dump(name,value):
    (RUN/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')

def event(name,**data):
    value={'at':datetime.now(timezone.utc).isoformat(),'phase':phase,'event':name,**data}
    report['events'].append(value)
    with (RUN/'events.jsonl').open('a') as f:f.write(json.dumps(value,ensure_ascii=False)+'\n')
    dump('report.json',report)
    print(json.dumps(value,ensure_ascii=False),flush=True)

def differences(a,b,path=''):
    result=[]
    if type(a)!=type(b):return [{'path':path,'expected':a,'actual':b}]
    if isinstance(a,dict):
        for k in sorted(set(a)|set(b)):
            child=k if not path else path+'.'+k
            if k not in a or k not in b:result.append({'path':child,'expectedPresent':k in a,'actualPresent':k in b,'expected':a.get(k),'actual':b.get(k)})
            else:result+=differences(a[k],b[k],child)
    elif isinstance(a,list):
        if len(a)!=len(b):result.append({'path':path+'.length','expected':len(a),'actual':len(b)})
        for i,(x,y) in enumerate(zip(a,b)):result+=differences(x,y,path+'['+str(i)+']')
    elif a!=b:result.append({'path':path,'expected':a,'actual':b})
    return result

def compare(label,a,b,timestamps=False):
    delta=differences(a,b)
    expected=[d for d in delta if timestamps and d['path'] in TIMES]
    unexpected=[d for d in delta if d not in expected]
    report['comparisons'][label]={'expected':a,'actual':b,'allDifferences':delta,'expectedTimestampChanges':expected,'unexpectedDifferences':unexpected}
    dump('report.json',report)
    assert not unexpected,label+': '+json.dumps(unexpected,ensure_ascii=False)

def launch(pw,name,offline=False,reuse=False):
    profile=PROFILES/name
    if not reuse:assert not profile.exists()
    c=pw.chromium.launch_persistent_context(str(profile),executable_path=BROWSER,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':1440,'height':1000},accept_downloads=True,locale='zh-TW',timezone_id='UTC',permissions=['clipboard-read','clipboard-write'])
    contexts.append(c)
    c.set_default_timeout(15000)
    c.set_offline(offline)
    p=c.pages[0] if c.pages else c.new_page()
    p.on('pageerror',lambda error:report['pageErrors'].append({'phase':phase,'error':str(error)}))
    return c,p

def close(c,label):
    browser=c.browser
    c.close()
    contexts.remove(c)
    value={'label':label,'contextClosed':True,'browserConnectedAfterClose':browser.is_connected() if browser else None}
    report['closures'].append(value)
    assert value['browserConnectedAfterClose'] is False
    event('full-browser-close',**value)

def top(p):
    p.evaluate("window.scrollTo({top:0,left:0,behavior:'instant'})")

def shot(p,name):
    p.screenshot(path=str(RUN/(name+'.jpg')),type='jpeg',quality=85,animations='disabled',full_page=False)

def state(p,label):
    value=p.evaluate("""key=>({
      url:location.href,
      native:JSON.parse(localStorage.getItem(key)),
      fields:Object.fromEntries(['service','people','month','date','timing','location','purpose','notes','name','contact'].map(k=>[k,document.getElementById(k).value])),
      selectedReferences:[...document.querySelectorAll('#selected-refs .ref-item')].map(e=>({image:e.querySelector('img').getAttribute('src'),title:e.querySelector('img').alt,removeLabel:e.querySelector('button').getAttribute('aria-label')})),
      summaryPhoto:document.querySelector('#summary-photo img')?.getAttribute('src'),
      summary:document.getElementById('summary').innerText,
      inquiryText:document.getElementById('inquiry-text').value
    })""",KEY)
    dump(label+'.json',value)
    return value

def authored_check(label,s,expected):
    compare(label+'-native',expected,s['native'],timestamps=True)
    compare(label+'-fields',{k:expected[k] for k in FIELDS},s['fields'])
    compare(label+'-reference-images',['assets/'+i+'.jpg' for i in expected['references']],[r['image'] for r in s['selectedReferences']])
    compare(label+'-reference-titles',['一起吃早餐','小小的世界'],[r['title'] for r in s['selectedReferences']])
    assert s['summaryPhoto']=='assets/'+expected['references'][0]+'.jpg'
    assert expected['notes'] in s['inquiryText']
    assert list(s['native'])==list(original)

def menu(p):
    if not p.locator('#draft-menu').evaluate('(e)=>e.open'):
        p.locator('#draft-menu > summary').click()

def import_file(p,path,prefix):
    menu(p)
    with p.expect_file_chooser() as pending:p.locator('#import-button').click()
    pending.value.set_files(str(path))
    p.wait_for_function("(prefix)=>document.getElementById('export-status').textContent.startsWith(prefix)&&document.getElementById('import-draft').value===''",arg=prefix)
    return feedback(p)

def feedback(p):
    return p.evaluate("""()=>{const e=document.getElementById('export-status'),r=e.getBoundingClientRect(),m=document.getElementById('draft-menu');return {
      text:e.textContent,rect:{x:r.x,y:r.y,width:r.width,height:r.height},
      inViewport:r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,
      insideDraftMenu:m.contains(e),menuOpen:m.open,scrollY,viewport:{width:innerWidth,height:innerHeight},activeElement:document.activeElement.id
    }}""")

def native_export(p,name):
    menu(p)
    with p.expect_download() as pending:p.locator('#download-draft').click()
    dl=pending.value
    path=RUN/name
    dl.save_as(str(path))
    assert dl.failure() is None
    event('native-download',file=name,suggestedFilename=dl.suggested_filename)
    return json.loads(path.read_text())

def quote(p):
    return p.locator('#summary .summary-line').filter(has=p.locator('span',has_text='方案費用')).locator('strong').inner_text()

def copy_inquiry(p,name):
    p.locator('#copy-inquiry').click()
    status='#copy-status' if p.locator('#copy-status').count() else '#export-status'
    p.wait_for_function("(selector)=>document.querySelector(selector).textContent.includes('已複製完整')",arg=status)
    text=p.evaluate('navigator.clipboard.readText()')
    (RUN/name).write_text(text)
    compare(name+'-clipboard-vs-complete',p.locator('#inquiry-text').input_value(),text)
    assert original['notes'] in text
    return text

def plan_line(text):
    return next(line for line in text.split('\n') if line.startswith('方案：'))

def action_metrics(p,selector):
    p.locator(selector).scroll_into_view_if_needed()
    return p.locator(selector).evaluate("""e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return {selector:e.id||e.tagName,text:e.textContent,rect:{x:r.x,y:r.y,width:r.width,height:r.height},inViewport:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,centerReachable:!!t&&(t===e||e.contains(t)),pageWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth}}""")

def zoom(p):
    return p.evaluate("""()=>{const root=document.documentElement,rootBefore={font:getComputedStyle(root).fontSize,line:getComputedStyle(root).lineHeight,zoom:getComputedStyle(root).zoom};
      if(window.__manri60OriginalStyles)for(const [e,font,line] of window.__manri60OriginalStyles){if(e.isConnected){if(font)e.style.setProperty('font-size',font);else e.style.removeProperty('font-size');if(line)e.style.setProperty('line-height',line);else e.style.removeProperty('line-height');}}
      const els=[...document.querySelectorAll('body,body *')].filter(e=>e instanceof HTMLElement);
      window.__manri60OriginalStyles=els.map(e=>[e,e.style.getPropertyValue('font-size'),e.style.getPropertyValue('line-height')]);
      const values=els.map(e=>{const s=getComputedStyle(e);return {e,font:parseFloat(s.fontSize),line:s.lineHeight==='normal'?parseFloat(s.fontSize)*1.2:parseFloat(s.lineHeight),selector:e.id?'#'+e.id:e.tagName}});
      for(const v of values){v.e.style.setProperty('font-size',v.font*2+'px','important');v.e.style.setProperty('line-height',v.line*2+'px','important');}
      return {method:'Snapshot every body HTMLElement computed font-size and line-height; double in px; HTML root remains unchanged; no zoom or transform.',rootBefore,rootAfter:{font:getComputedStyle(root).fontSize,line:getComputedStyle(root).lineHeight,zoom:getComputedStyle(root).zoom},elements:values.map(v=>({selector:v.selector,beforeFont:v.font,beforeLine:v.line,afterFont:parseFloat(getComputedStyle(v.e).fontSize),afterLine:getComputedStyle(v.e).lineHeight==='normal'?null:parseFloat(getComputedStyle(v.e).lineHeight),afterLineCSS:getComputedStyle(v.e).lineHeight,declaredLine:v.e.style.lineHeight,tag:v.e.tagName})),pageWidth:root.scrollWidth,viewportWidth:innerWidth};
    }""")

def font_observation(p):
    return p.evaluate("""()=>Object.fromEntries(['html','body','#notes','#people','#save-draft','#summary .summary-line','#summary .summary-line strong'].map(s=>{const e=document.querySelector(s),c=getComputedStyle(e);return [s,{font:c.fontSize,line:c.lineHeight,inline:e.getAttribute('style')}]}))""")

def flow_bounds(p):
    return p.evaluate("()=>{const panel=document.querySelector('.inquiry-preview').getBoundingClientRect(),grid=document.querySelector('.inquiry-layout').getBoundingClientRect(),footer=document.querySelector('.site-footer').getBoundingClientRect();return {panelBottom:panel.bottom+scrollY,gridBottom:grid.bottom+scrollY,footerTop:footer.top+scrollY,panelPastGrid:panel.bottom-grid.bottom,footerPastPanel:footer.top-panel.bottom,footerBelowPanel:footer.top>=panel.bottom}}")

def layouts(p,variant):
    result={}
    p.set_viewport_size({'width':390,'height':480})
    p.reload(wait_until='load')
    p.evaluate('document.fonts.ready')
    top(p)
    shot(p,variant+'-390x480-top')
    metrics=[]
    for selector in ['#save-draft','#copy-inquiry']:
        m=action_metrics(p,selector);metrics.append(m)
        assert m['inViewport'] and m['centerReachable'] and m['pageWidth']<=390
        p.locator(selector).click()
        shot(p,variant+'-390x480-'+selector[1:])
    short_flow=flow_bounds(p)
    top(p)
    import_file(p,EV/'original-invalid-draft.json','無法匯入。')
    result['shortPhone']={'viewport':{'width':390,'height':480},'actions':metrics,'invalidFeedback':feedback(p),'copyFlow':short_flow}
    shot(p,variant+'-390x480-invalid-feedback')
    if variant=='after':assert result['shortPhone']['invalidFeedback']['inViewport']
    p.locator('#draft-menu > summary').press('Escape')
    p.set_viewport_size({'width':320,'height':800})
    p.reload(wait_until='load')
    p.evaluate('document.fonts.ready')
    top(p)
    z=zoom(p)
    dump(variant+'-320-text2x-initial-computed.json',z)
    assert z['rootBefore']==z['rootAfter']
    assert all(abs(v['afterFont']-2*v['beforeFont'])<.05 for v in z['elements'])
    assert all(abs(v['afterLine']-2*v['beforeLine'])<.05 for v in z['elements'] if v['afterLine'] is not None)
    native_selects=[v for v in z['elements'] if v['afterLine'] is None]
    assert all(v['tag']=='SELECT' and v['afterLineCSS']=='normal' for v in native_selects)
    dump(variant+'-native-select-line-height.json',native_selects)
    shot(p,variant+'-320-text2x-top')
    p.locator('#people').fill('5')
    first=font_observation(p)
    dump(variant+'-320-text2x-first-rerender.json',first)
    reapplied=zoom(p)
    dump(variant+'-320-text2x-reapplied-computed.json',reapplied)
    actions=[]
    m=action_metrics(p,'#save-draft');actions.append(m)
    p.locator('#save-draft').click()
    dump(variant+'-320-text2x-save-first-rerender.json',font_observation(p))
    zoom(p)
    shot(p,variant+'-320-text2x-save')
    m=action_metrics(p,'#copy-inquiry');actions.append(m)
    copied=copy_inquiry(p,variant+'-320-text2x-copy.txt')
    assert 'NT$ 6,800' in plan_line(copied)
    shot(p,variant+'-320-text2x-copy')
    narrow_flow=flow_bounds(p)
    top(p)
    invalid=import_file(p,EV/'original-invalid-draft.json','無法匯入。')
    shot(p,variant+'-320-text2x-invalid-feedback')
    menu(p)
    for s in ['#import-button','#download-draft']:
        actions.append(action_metrics(p,s))
    width=p.evaluate('document.documentElement.scrollWidth')
    result['narrowText2x']={'viewport':{'width':320,'height':800},'htmlUnchanged':z['rootBefore']==z['rootAfter'],'initialElementCount':len(z['elements']),'firstRerender':first,'pageWidth':width,'actions':actions,'invalidFeedback':invalid,'copyFlow':narrow_flow}
    dump(variant+'-layout-metrics.json',result)
    assert width<=320
    assert all(a['inViewport'] and a['centerReachable'] for a in actions)
    if variant=='after':
        assert invalid['inViewport']
        assert short_flow['footerBelowPanel'] and narrow_flow['footerBelowPanel']
    p.set_viewport_size({'width':1440,'height':1000})
    p.reload(wait_until='load')
    p.locator('#people').fill('7')
    p.locator('#save-draft').click()
    top(p)
    shot(p,variant+'-desktop-final')
    result['desktop']={'viewport':{'width':1440,'height':1000},'pageWidth':p.evaluate('document.documentElement.scrollWidth')}
    return result

try:
    syntax=[]
    for file in ['app.js','offline.js','sw.js']:
        command=['node','--check',str(ROOT/'docs/studies/plain-brief-photography/refinement-4'/file)]
        result=subprocess.run(command,capture_output=True,text=True)
        syntax.append({'command':command,'exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr})
        assert result.returncode==0,result.stderr
    report['syntax']=syntax
    pw=sync_playwright().start()
    for variant,version in [('before','refinement-3'),('after','refinement-4')]:
        phase=variant
        v={'version':version}
        report['variants'][variant]=v
        c,p=launch(pw,variant)
        response=p.goto(BASE+version+'/#inquiry',wait_until='load')
        p.evaluate('document.fonts.ready')
        assert p.evaluate('(k)=>localStorage.getItem(k)',KEY) is None
        v['initialEmpty']=True
        v['importFeedback']=import_file(p,EV/'original-native-source.json','已匯入草稿。')
        shot(p,variant+'-desktop-import-feedback')
        loaded=state(p,variant+'-imported-source')
        authored_check(variant+'-import-source',loaded,original)
        v['sevenPeople']={'summaryQuote':quote(p),'completePlan':plan_line(loaded['inquiryText'])}
        copy=copy_inquiry(p,variant+'-seven-inquiry-copy.txt')
        v['sevenPeople']['clipboardPlan']=plan_line(copy)
        export7=native_export(p,variant+'-seven-native.json')
        compare(variant+'-seven-download',original,export7,timestamps=True)
        v['sevenPeople']['nativeDownloadContainsPrice']=any(k in export7 for k in ['price','quote','fee'])
        v['sevenPeople']['downloadedPeople']=export7['people']
        v['sevenPeople']['requestedQuote']=all('洽詢報價' in v['sevenPeople'][k] for k in ['summaryQuote','completePlan','clipboardPlan'])
        p.locator('#people').fill('5')
        five=state(p,variant+'-five-people')
        expected5={**original,'people':'5'}
        authored_check(variant+'-five',five,expected5)
        copy5=copy_inquiry(p,variant+'-five-inquiry-copy.txt')
        export5=native_export(p,variant+'-five-native.json')
        compare(variant+'-five-download',expected5,export5,timestamps=True)
        v['fivePeople']={'summaryQuote':quote(p),'completePlan':plan_line(five['inquiryText']),'clipboardPlan':plan_line(copy5),'downloadedPeople':export5['people']}
        assert all('NT$ 6,800' in v['fivePeople'][k] for k in ['summaryQuote','completePlan','clipboardPlan'])
        p.locator('#people').fill('7')
        p.locator('#save-draft').click()
        top(p)
        before_invalid=state(p,variant+'-before-invalid')
        v['invalidFeedback']=import_file(p,EV/'original-invalid-draft.json','無法匯入。')
        shot(p,variant+'-desktop-invalid-feedback')
        after_invalid=state(p,variant+'-after-invalid')
        compare(variant+'-invalid-import-preserves-all-14',before_invalid['native'],after_invalid['native'])
        compare(variant+'-invalid-import-preserves-fields',before_invalid['fields'],after_invalid['fields'])
        v['malformedFeedback']=import_file(p,EV/'malformed-draft.json','無法匯入。')
        malformed=state(p,variant+'-after-malformed')
        compare(variant+'-malformed-import-preserves-all-14',after_invalid['native'],malformed['native'])
        top(p)
        import_file(p,RUN/(variant+'-five-native.json'),'已匯入草稿。')
        assert p.locator('#people').input_value()=='5'
        p.get_by_role('button',name='復原匯入',exact=True).click()
        undone=state(p,variant+'-import-undone')
        authored_check(variant+'-undo',undone,original)
        v['undoRestoredPeople']=undone['native']['people']
        v['layouts']=layouts(p,variant)
        saved=state(p,variant+'-source-before-transfer')
        authored_check(variant+'-source-before-transfer',saved,original)
        export=native_export(p,variant+'-transfer-native.json')
        compare(variant+'-transfer-download',original,export,timestamps=True)
        close(c,variant+'-source-closed')

        phase=variant+'-fresh-import'
        c,p=launch(pw,variant+'-fresh-import')
        p.goto(BASE+version+'/#inquiry',wait_until='load')
        assert p.evaluate('(k)=>localStorage.getItem(k)',KEY) is None
        import_file(p,RUN/(variant+'-transfer-native.json'),'已匯入草稿。')
        imported=state(p,variant+'-fresh-import')
        authored_check(variant+'-fresh-import',imported,original)
        v['downloadReimportQuote']=quote(p)
        compare(variant+'-download-to-new-profile',export,imported['native'],timestamps=True)
        p.reload(wait_until='load')
        reloaded=state(p,variant+'-fresh-import-reloaded')
        compare(variant+'-fresh-reload-all-14',imported['native'],reloaded['native'])
        p.evaluate('navigator.serviceWorker.ready')
        p.wait_for_function('navigator.serviceWorker.controller!==null')
        v['serviceWorker']=p.evaluate('({scope:navigator.serviceWorker.controller.scriptURL})')
        close(c,variant+'-fresh-import-full-close')

        phase=variant+'-offline-full-reopen'
        c,p=launch(pw,variant+'-fresh-import',offline=True,reuse=True)
        response=p.goto(BASE+version+'/#inquiry',wait_until='load')
        p.evaluate('document.fonts.ready')
        reopened=state(p,variant+'-offline-full-reopen')
        compare(variant+'-offline-full-browser-reopen-all-14',reloaded['native'],reopened['native'])
        authored_check(variant+'-offline-full-browser-authored',reopened,original)
        v['offlineFullReopen']={'status':response.status,'fromServiceWorker':response.from_service_worker,'offlineSetBeforeFirstNavigation':True,'all14FieldsPreserved':True}
        v['offlineFullReopen']['outsideScopeProbe']=p.evaluate("""async()=>{try{await fetch('/manri60-network-probe',{cache:'no-store'});return {failed:false}}catch(e){return {failed:true,error:e.message}}}""")
        assert response.from_service_worker and v['offlineFullReopen']['outsideScopeProbe']['failed']
        shot(p,variant+'-offline-full-reopen')
        v['offlineFullReopen']['summaryQuote']=quote(p)
        reexport=native_export(p,variant+'-offline-native-reexport.json')
        compare(variant+'-offline-reexport',export,reexport,timestamps=True)
        close(c,variant+'-offline-reopen-closed')
        if variant=='after':
            assert v['sevenPeople']['requestedQuote']
            assert v['importFeedback']['inViewport'] and v['importFeedback']['insideDraftMenu'] and v['importFeedback']['menuOpen']
            assert v['invalidFeedback']['inViewport'] and v['invalidFeedback']['insideDraftMenu'] and v['invalidFeedback']['menuOpen']
            assert '洽詢報價' in v['downloadReimportQuote']
            assert '洽詢報價' in v['offlineFullReopen']['summaryQuote']
        event('variant-complete',variant=variant,quote7=v['sevenPeople']['summaryQuote'],invalidVisible=v['invalidFeedback']['inViewport'],invalidY=v['invalidFeedback']['rect']['y'])
    assert report['variants']['before']['sevenPeople']['requestedQuote'] is False
    assert report['variants']['before']['invalidFeedback']['inViewport'] is False
    assert not report['pageErrors']
    report['outcome']='passed'
    phase='complete'
    event('matched-replay-passed',comparisons=len(report['comparisons']))
except Exception as error:
    report['outcome']='failed'
    report['failure']={'phase':phase,'error':str(error),'traceback':traceback.format_exc()}
    (RUN/'failure.txt').write_text(traceback.format_exc())
    event('failure',error=str(error))
    raise
finally:
    for c in list(contexts):
        try:close(c,'finally-owned-browser')
        except Exception as error:report['closures'].append({'error':str(error)})
    if pw:pw.stop()
    report['finishedAt']=datetime.now(timezone.utc).isoformat()
    dump('report.json',report)
