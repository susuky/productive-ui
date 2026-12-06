from pathlib import Path
from datetime import datetime, timezone
import argparse, json, subprocess, traceback
from playwright.sync_api import sync_playwright
ROOT=Path.cwd()
ART=ROOT/'.artifacts/manri-evolution-69'
EV=ROOT/'evidence/v08/manri-evolution-69'
DOC=ROOT/'docs/reviews/v08/manri-evolution-69'
BROWSER='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
BASE='http://127.0.0.1:19544/studies/plain-brief-photography/'
KEY='manri.inquiry.v1'
FIELDS=['service','people','month','date','timing','location','purpose','notes','name','contact']
TIMES={'updatedAt','savedAt'}
parser=argparse.ArgumentParser();parser.add_argument('--run-label',default='replay-new');args=parser.parse_args()
RUN=EV/args.run_label;PROFILES=ART/args.run_label
if RUN.exists() or PROFILES.exists():raise RuntimeError('Use a new label to retain earlier evidence.')
RUN.mkdir(parents=True);PROFILES.mkdir(parents=True)
original=json.loads((EV/'photography-native-import-continued.json').read_text())
authored=json.loads((EV/'photography-external-original.json').read_text())
followup=(EV/'photography-transfer-followup-original.txt').read_text()
assert original['notes']==authored['body'].replace(authored['middle_before'],authored['middle_after'])+authored['offline_addition']+followup
assert len(original)==14
report={'startedAt':datetime.now(timezone.utc).isoformat(),'method':'Matched full review-62 continued native inquiry; UI imports, all ten fields, ordered photo IDs, actual clipboard and downloads, complete browser closure and offline first navigation. Root-fixed actual doubled computed descendant fonts and numeric line heights; native appearance retained.','originalNative':original,'originalNativeFields':list(original),'comparisons':{},'variants':{},'closures':[],'pageErrors':[],'events':[],'audits':{}}
contexts=[];phase='start';pw=None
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
    compare(label+'-reference-titles',['手與土之間','你正在做的事'],[r['title'] for r in s['selectedReferences']])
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

def font_observation(p):
    return p.evaluate("""()=>Object.fromEntries(['html','body','#notes','#people','#save-draft','#summary .summary-line','#summary .summary-line strong'].map(s=>{const e=document.querySelector(s),c=getComputedStyle(e);return [s,{font:c.fontSize,line:c.lineHeight,inline:e.getAttribute('style')}]}))""")

def flow_bounds(p):
    return p.evaluate("()=>{const panel=document.querySelector('.inquiry-preview').getBoundingClientRect(),grid=document.querySelector('.inquiry-layout').getBoundingClientRect(),footer=document.querySelector('.site-footer').getBoundingClientRect();return {panelBottom:panel.bottom+scrollY,gridBottom:grid.bottom+scrollY,footerTop:footer.top+scrollY,panelPastGrid:panel.bottom-grid.bottom,footerPastPanel:footer.top-panel.bottom,footerBelowPanel:footer.top>=panel.bottom}}")


def scalar_rows(a,b,path='$'):
    rows=[]
    if isinstance(a,dict) and isinstance(b,dict):
        for k in sorted(set(a)|set(b)):
            if k not in a or k not in b:rows.append({'path':path+'.'+k,'expected':a.get(k),'actual':b.get(k),'equal':False})
            else:rows+=scalar_rows(a[k],b[k],path+'.'+k)
    elif isinstance(a,list) and isinstance(b,list):
        rows.append({'path':path+'.length','expected':len(a),'actual':len(b),'equal':len(a)==len(b)})
        for i in range(max(len(a),len(b))):
            rows+=scalar_rows(a[i] if i<len(a) else None,b[i] if i<len(b) else None,path+'['+str(i)+']')
    else:rows.append({'path':path,'expected':a,'actual':b,'equal':a==b})
    return rows

def compare(label,a,b,timestamps=False):
    delta=differences(a,b)
    times=[d for d in delta if timestamps and d['path'] in TIMES]
    unexpected=[d for d in delta if d not in times]
    report['comparisons'][label]={'expected':a,'actual':b,'rows':scalar_rows(a,b),'allDifferences':delta,'expectedTimestampChanges':times,'unexpectedDifferences':unexpected}
    dump('report.json',report)
    assert not unexpected,label+': '+json.dumps(unexpected,ensure_ascii=False)

def zoom(p,label):
    z=p.evaluate((DOC/'text2x.js').read_text())
    dump(label+'-computed.json',z)
    assert z['rootBefore']==z['rootAfter']
    assert not z['fontFailures'] and not z['lineFailures'] and not z['appearanceFailures']
    return z

def audit(p,label,root):
    script=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
    result=p.evaluate('('+script+')',{'root':root})
    p.add_script_tag(path=str(ROOT/'node_modules/axe-core/axe.min.js'))
    axe=p.evaluate("""async root=>await axe.run({include:[[root]]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})""",root)
    dump(label+'-audit-interface.json',result);dump(label+'-axe.json',axe)
    report['audits'][label]={'root':root,'interfaceFindings':result['findings'],'manualPaintCases':result['manual'],'axeViolations':axe['violations'],'axeIncomplete':axe['incomplete']}
    event('affected-surface-audit',label=label,interfaceFindings=len(result['findings']),axeViolations=len(axe['violations']))

def goto_home(p,version,w,h):
    p.set_viewport_size({'width':w,'height':h})
    p.goto(BASE+version+'/#home',wait_until='load')
    p.reload(wait_until='load');p.evaluate('document.fonts.ready');top(p)

def homes(p,version,label):
    observations={}
    for w,h,scale in [(1440,1000,1),(320,800,1),(390,480,1),(390,480,2)]:
        goto_home(p,version,w,h)
        name=label+'-'+str(w)+'x'+str(h)+'-text'+str(scale)+'x-home'
        if scale==2:zoom(p,name)
        top(p);m=p.evaluate((DOC/'hero-metrics.js').read_text())
        dump(name+'-metrics.json',m);shot(p,name);observations[name]=m
        assert m['pageWidth']<=w
        if w==1440:audit(p,name,'.hero')
        if scale==2:
            if label=='after':
                assert len(m['lines'])==2 and m['action']['inViewport']
                assert m['occlusion']['allPointsClear'] and m['occlusion']['footerIntersectionArea']==0 and not m['occlusion']['intersectingOverlays']
                assert m['image']['bottom']<=h and m['image']['height']>=80
            p.locator('.hero .button').click()
            assert p.evaluate('location.hash')=='#work'
            shot(p,label+'-short-text2x-portfolio-action')
            event('hero-action',variant=label,visibleBeforeClick=m['action']['inViewport'],glyphLines=[l['text'] for l in m['lines']])
    return observations

def photography(p,version,label):
    goto_home(p,version,1440,1000)
    expected_id='portrait-sun' if label=='before' else 'family-breakfast'
    expected_title='午後，剛剛好' if label=='before' else '一起吃早餐'
    p.locator('.hero [data-open-photo]').click()
    assert p.locator('#photo-title').inner_text()==expected_title
    assert p.locator('#detail-image').get_attribute('src')=='assets/'+expected_id+'.jpg'
    shot(p,label+'-hero-detail')
    p.locator('#use-photo').click()
    expected={**original,'service':'portrait' if label=='before' else 'family','references':original['references']+[expected_id]}
    changed=state(p,label+'-hero-use-photo')
    compare(label+'-hero-reference-service',expected,changed['native'],timestamps=True)
    assert changed['summaryPhoto']=='assets/brand-hands.jpg'
    import_file(p,EV/'photography-native-import-continued.json','已匯入草稿。')
    goto_home(p,version,1440,1000)
    p.locator('a[href="#work"]').first.click();p.locator('#work').scroll_into_view_if_needed()
    shot(p,label+'-portfolio-all')
    ids=p.locator('#gallery [data-photo]').count() if p.locator('#gallery [data-photo]').count() else p.locator('#gallery .photo-card').count()
    assert ids==6
    sequence=p.locator('#gallery .photo-card').evaluate_all('(els)=>els.map(e=>e.dataset.photo)')
    p.locator('[data-filter="brand"]').click()
    p.locator('#gallery [data-open-photo="brand-hands"]').click()
    assert p.locator('#photo-title').inner_text()=='手與土之間'
    p.locator('#next-photo').click()
    assert p.locator('#photo-title').inner_text()=='你正在做的事'
    assert p.locator('#detail-image').get_attribute('src')=='assets/brand-studio.jpg'
    assert p.locator('#next-photo').is_disabled()
    shot(p,label+'-brand-direction')
    p.locator('#use-photo').click()
    restored=state(p,label+'-brand-use-photo')
    authored_check(label+'-brand-use-photo',restored,original)
    p.locator('.site-header .wordmark').click();p.locator('.hero [data-open-photo]').click()
    scope={'position':p.locator('#photo-position').inner_text(),'title':p.locator('#photo-title').inner_text(),'nextDisabled':p.locator('#next-photo').is_disabled(),'galleryFilter':p.locator('[data-filter][aria-pressed=true]').get_attribute('data-filter')}
    shot(p,label+'-hero-after-brand-filter')
    if label=='after':
        assert scope['position']=='01 / 06' and scope['galleryFilter']=='brand' and not scope['nextDisabled']
        p.locator('#next-photo').click();assert p.locator('#photo-title').inner_text()=='手與土之間'
    p.locator('#close-photo').click();assert p.locator('[data-filter=brand]').get_attribute('aria-pressed')=='true'
    p.locator('.inquiry-link').click();authored_check(label+'-hero-scope-preserved',state(p,label+'-hero-scope-preserved'),original)
    return {'heroPhoto':expected_id,'heroService':expected['service'],'allSixPhotos':sequence,'brandNextPhoto':'brand-studio','brandUseService':restored['fields']['service'],'heroAfterBrandFilter':scope}

def eligibility(p,label):
    result=[]
    for service,people,fixed in [('portrait','1',True),('portrait','2',False),('brand','1',True),('brand','2',False),('brand','5',False),('family','1',False),('family','2',True),('family','5',True),('family','6',False),('family','7',False)]:
        p.locator('#service').select_option(service);p.locator('#people').fill(people)
        summary=quote(p);text=copy_inquiry(p,label+'-quote-'+service+'-'+people+'.txt')
        line=plan_line(text)
        assert ('NT$' in summary)==fixed and ('洽詢報價' in summary)==(not fixed)
        assert summary in line
        result.append({'service':service,'people':people,'summary':summary,'clipboardPlan':line,'fixedBasePrice':fixed})
    p.locator('#service').select_option(original['service']);p.locator('#people').fill(original['people']);p.locator('#name').click()
    authored_check(label+'-eligibility-restored',state(p,label+'-eligibility-restored'),original)
    return result

def table_context(p):
    return p.evaluate("""()=>{const w=document.querySelector('.comparison-wrap'),wr=w.getBoundingClientRect(),box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
    const rows=[...document.querySelectorAll('.comparison tbody tr')].filter(r=>!r.classList.contains('service-select-row')).map(r=>{const h=r.querySelector('th'),b=r.lastElementChild,hr=box(h),br=box(b);return{label:h.textContent,heading:hr,brandText:b.textContent,brand:br,labelHorizontallyVisible:hr.x>=wr.left-.5&&hr.right<=wr.right+.5,brandHorizontallyVisible:br.x>=Math.max(wr.left,hr.right)-.5&&br.right<=wr.right+.5,position:getComputedStyle(h).position}});
    return{scrollLeft:w.scrollLeft,scrollWidth:w.scrollWidth,clientWidth:w.clientWidth,wrap:box(w),remainingPlanWidth:wr.width-rows[0].heading.width,rows,pageWidth:document.documentElement.scrollWidth}}""")

def services_journey(p,version,label):
    goto_home(p,version,320,800)
    zoom(p,label+'-services-text2x')
    p.locator('a[href="#services"]').first.click()
    p.locator('.comparison').evaluate("(e)=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY,behavior:'instant'})")
    left=table_context(p);shot(p,label+'-320-text2x-services-left')
    p.locator('.comparison-wrap').hover();p.mouse.wheel(2000,0)
    p.wait_for_function("()=>{const e=document.querySelector('.comparison-wrap');return e.scrollLeft>=e.scrollWidth-e.clientWidth-1}")
    right=table_context(p);shot(p,label+'-320-text2x-services-right')
    assert right['scrollLeft']>0 and right['pageWidth']<=320
    if label=='after':assert all(r['labelHorizontallyVisible'] and r['brandHorizontallyVisible'] for r in right['rows'])
    audit(p,label+'-services-text2x','#services')
    action=action_metrics(p,'[data-choose-service="brand"]')
    p.locator('[data-choose-service="brand"]').click()
    assert p.locator('#service').input_value()=='brand'
    first=font_observation(p);dump(label+'-service-selection-first-rerender.json',first)
    zoom(p,label+'-service-selection-reapplied')
    selected=state(p,label+'-service-selected')
    authored_check(label+'-service-selected',selected,original)
    assert '洽詢報價' in quote(p)
    shot(p,label+'-service-selected')
    return {'left':left,'right':right,'action':action,'resultingService':selected['fields']['service'],'resultingPeople':selected['fields']['people'],'quote':quote(p)}

def compact_inquiry(p,version,label):
    results={}
    for w,h,scale in [(390,480,1),(390,480,2),(320,800,2)]:
        p.set_viewport_size({'width':w,'height':h})
        p.goto(BASE+version+'/#inquiry',wait_until='load');p.reload(wait_until='load');p.evaluate('document.fonts.ready');top(p)
        name=label+'-'+str(w)+'x'+str(h)+'-text'+str(scale)+'x-inquiry'
        if scale==2:zoom(p,name)
        shot(p,name+'-top')
        actions=[]
        for selector in ['#save-draft','#copy-inquiry']:
            m=action_metrics(p,selector);actions.append(m)
            assert m['centerReachable'] and m['pageWidth']<=w
            if selector=='#copy-inquiry':
                text=copy_inquiry(p,name+'-copy.txt');assert original['name'] in text
            else:p.locator(selector).click()
            if scale==2:
                dump(name+'-'+selector.lstrip('#')+'-first-rerender.json',font_observation(p))
                zoom(p,name+'-'+selector.lstrip('#')+'-reapplied')
            shot(p,name+'-'+selector.lstrip('#'))
        footer=flow_bounds(p)
        assert footer['footerBelowPanel']
        s=state(p,name+'-saved');authored_check(name+'-preserved',s,original)
        top(p)
        feedback_result=import_file(p,EV/'invalid-draft.json','無法匯入。')
        assert feedback_result['insideDraftMenu'] and feedback_result['menuOpen']
        shot(p,name+'-import-feedback')
        p.locator('#draft-menu > summary').press('Escape')
        if w==390 and scale==2:audit(p,name,'#inquiry-view')
        results[name]={'actions':actions,'footer':footer,'feedback':feedback_result,'notesGeometry':p.locator('#notes').evaluate("(e)=>({font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight})")}
    return results

def offline_ready(c,p):
    p.evaluate('navigator.serviceWorker.ready')
    p.wait_for_function('navigator.serviceWorker.controller!==null')
    c.new_cdp_session(p).send('Network.clearBrowserCache')
    return p.evaluate("()=>({controller:navigator.serviceWorker.controller.scriptURL,href:location.href})")

def offline_open(p,version,label):
    response=p.goto(BASE+version+'/#inquiry',wait_until='load')
    p.evaluate('document.fonts.ready')
    probe=p.evaluate("async()=>{try{await fetch('/outside-manri69-offline-scope?'+Date.now(),{cache:'no-store'});return {networkFailed:false}}catch(e){return {networkFailed:true,error:String(e)}}}")
    assert response.from_service_worker and probe['networkFailed']
    shot(p,label)
    value={'status':response.status,'fromServiceWorker':response.from_service_worker,'probe':probe}
    event('offline-first-navigation',label=label,**value)
    return value

try:
    syntax=[]
    for file in ['app.js','offline.js','sw.js']:
        command=['node','--check',str(ROOT/'docs/studies/plain-brief-photography/refinement-5'/file)]
        result=subprocess.run(command,capture_output=True,text=True)
        syntax.append({'command':command,'exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr})
        assert result.returncode==0,result.stderr
    report['syntax']=syntax
    pw=sync_playwright().start()
    for label,version in [('before','refinement-4'),('after','refinement-5')]:
        phase=label;v={'version':version};report['variants'][label]=v
        c,p=launch(pw,label);p.emulate_media(reduced_motion='reduce')
        p.goto(BASE+version+'/#inquiry',wait_until='load');p.evaluate('document.fonts.ready')
        assert p.evaluate('(k)=>localStorage.getItem(k)',KEY) is None
        v['emptyProfile']=True
        v['importFeedback']=import_file(p,EV/'photography-native-import-continued.json','已匯入草稿。')
        shot(p,label+'-desktop-import')
        authored_check(label+'-import-original',state(p,label+'-imported'),original)
        v['completeClipboard']=copy_inquiry(p,label+'-complete-inquiry.txt')
        initial=native_export(p,label+'-native-initial.json')
        compare(label+'-initial-native-download',original,initial,timestamps=True)
        audit(p,label+'-desktop-inquiry','#inquiry-view')
        v['eligibility']=eligibility(p,label)
        top(p);before_invalid=state(p,label+'-before-invalid')
        v['invalidFeedback']=import_file(p,EV/'invalid-draft.json','無法匯入。')
        after_invalid=state(p,label+'-after-invalid')
        compare(label+'-invalid-preserved',before_invalid['native'],after_invalid['native'])
        v['malformedFeedback']=import_file(p,EV/'malformed-draft.json','無法匯入。')
        compare(label+'-malformed-preserved',after_invalid['native'],state(p,label+'-malformed')['native'])
        import_file(p,EV/'photography-native-source.json','已匯入草稿。')
        assert p.locator('#notes').input_value()==json.loads((EV/'photography-native-source.json').read_text())['notes']
        p.get_by_role('button',name='復原匯入',exact=True).click()
        authored_check(label+'-undo-import',state(p,label+'-undo-import'),original)
        p.locator('#draft-menu > summary').press('Escape')
        v['homes']=homes(p,version,label)
        v['photography']=photography(p,version,label)
        v['services']=services_journey(p,version,label)
        v['compactInquiry']=compact_inquiry(p,version,label)
        p.set_viewport_size({'width':1440,'height':1000});p.reload(wait_until='load');p.evaluate('document.fonts.ready')
        transfer=native_export(p,label+'-native-transfer.json')
        compare(label+'-transfer-native',original,transfer,timestamps=True)
        source_saved=state(p,label+'-source-before-close')
        v['sourceWorker']=offline_ready(c,p)
        close(c,label+'-source-full-close')

        phase=label+'-source-offline';c,p=launch(pw,label,offline=True,reuse=True)
        v['sourceOffline']=offline_open(p,version,label+'-source-offline-first-navigation')
        reopened=state(p,label+'-source-offline-reopened')
        compare(label+'-source-offline-exact-native',source_saved['native'],reopened['native'])
        authored_check(label+'-source-offline-original',reopened,original)
        close(c,label+'-source-offline-full-close')

        phase=label+'-transfer';c,p=launch(pw,label+'-transfer')
        p.goto(BASE+version+'/#inquiry',wait_until='load');p.evaluate('document.fonts.ready')
        assert p.evaluate('(k)=>localStorage.getItem(k)',KEY) is None
        shot(p,label+'-transfer-empty')
        import_file(p,RUN/(label+'-native-transfer.json'),'已匯入草稿。')
        transferred=state(p,label+'-transferred')
        compare(label+'-actual-download-to-empty-profile',transfer,transferred['native'],timestamps=True)
        authored_check(label+'-transferred-original',transferred,original)
        p.reload(wait_until='load')
        compare(label+'-transfer-reload-exact-native',transferred['native'],state(p,label+'-transfer-reloaded')['native'])
        v['transferWorker']=offline_ready(c,p)
        close(c,label+'-transfer-full-close')

        phase=label+'-transfer-offline';c,p=launch(pw,label+'-transfer',offline=True,reuse=True)
        v['transferOffline']=offline_open(p,version,label+'-transfer-offline-first-navigation')
        restored=state(p,label+'-transfer-offline-restored')
        compare(label+'-transfer-offline-exact-native',transferred['native'],restored['native'])
        authored_check(label+'-transfer-offline-original',restored,original)
        offline_native=native_export(p,label+'-native-offline-reexport.json')
        compare(label+'-source-to-restored-download-all-fields',transfer,offline_native,timestamps=True)
        copy_inquiry(p,label+'-offline-restored-copy.txt')
        close(c,label+'-transfer-offline-full-close')
        event('variant-complete',variant=label)
    assert not report['pageErrors'],report['pageErrors']
    report['passed']=True
except BaseException as error:
    report['passed']=False;report['error']={'phase':phase,'type':type(error).__name__,'message':str(error),'traceback':traceback.format_exc()}
    traceback.print_exc()
finally:
    for c in list(contexts):
        try:close(c,'finally-cleanup')
        except BaseException as e:report['closures'].append({'error':str(e)})
    if pw:pw.stop()
    report['finishedAt']=datetime.now(timezone.utc).isoformat();dump('report.json',report)
    print(json.dumps({'passed':report.get('passed'),'report':str(RUN/'report.json'),'pageErrors':report['pageErrors'],'error':report.get('error')},ensure_ascii=False),flush=True)
if not report.get('passed'):raise SystemExit(1)
