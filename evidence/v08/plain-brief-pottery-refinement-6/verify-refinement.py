"""Operate the same downloaded class data in P5/P6 and retain matched UI evidence."""
from pathlib import Path
from datetime import datetime, timezone
import json, shutil
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/plain-brief-pottery-refinement-6'
SOURCE=ROOT/'evidence/v08/ordinary-cold-21/downloads/P-1796471307638-__-____-2026-12-05.json'
original=json.loads(SOURCE.read_text())
course='cmxack5140'
def import_file(page,path):
    page.locator('#data-menu-button').click()
    with page.expect_file_chooser() as fc:
        page.locator('#action-menu button').filter(has_text='匯入課程資料').click()
    fc.value.set_files(str(path))
    page.locator('#submit-form').filter(has_text='取代並匯入').click()
    page.locator('#modal').wait_for(state='hidden')
    if page.locator('#dismiss-feedback').is_visible():page.locator('#dismiss-feedback').click()
def export_file(page,path):
    page.locator('#data-menu-button').click()
    with page.expect_download() as dl:
        page.locator('#action-menu button').filter(has_text='下載資料備份').click()
    dl.value.save_as(str(path))
    return json.loads(path.read_text())
def enlarge(page,out):
    rows=page.evaluate("""()=>{const all=Array.from(document.querySelectorAll('*')).filter(e=>e instanceof HTMLElement),rows=all.map((e,i)=>{const s=getComputedStyle(e),line=parseFloat(s.lineHeight);return {element:e,index:i,tag:e.tagName,id:e.id,cls:e.className,font:parseFloat(s.fontSize),lineText:s.lineHeight,line:Number.isFinite(line)?line:null}});for(const r of rows){r.element.style.setProperty('font-size',r.font*2+'px','important');if(r.line!==null)r.element.style.setProperty('line-height',r.line*2+'px','important')}return rows.map(({element,...r})=>{const s=getComputedStyle(element),line=parseFloat(s.lineHeight);return {...r,afterFont:parseFloat(s.fontSize),afterLine:Number.isFinite(line)?line:null}})}""")
    out.write_text(json.dumps(rows,indent=2)+'\n')
    bad=[r for r in rows if abs(r['font']*2-r['afterFont'])>.05 or r['line'] is not None and (r['afterLine'] is None or abs(r['line']*2-r['afterLine'])>.05)]
    assert not bad,bad[:3]
    return {'samples':len(rows),'numericLineHeights':sum(r['line'] is not None for r in rows),'nativeNormalLineHeights':sum(r['line'] is None for r in rows),'mismatches':len(bad)}
def geometry(page):
    return page.evaluate("""()=>{const box=n=>n?.getClientRects().length?n.getBoundingClientRect().toJSON():null,visible=n=>n.getClientRects().length>0,next=document.querySelector('#next-month'),pane=document.querySelector('.course-pane'),nr=box(next),pr=box(pane),button=document.querySelector('#add-registration'),first=document.querySelector('#enrolled-roster tbody tr'),nums=Array.from(document.querySelectorAll('.cell-number')).filter(visible).map(n=>{const r=document.createRange();r.selectNodeContents(n);return {text:n.textContent,rect:box(n),textLines:r.getClientRects().length}});return {viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,horizontalOverflow:document.documentElement.scrollWidth>innerWidth,nextMonth:nr,coursePane:pr,nextMonthInsidePane:!nr||!pr||nr.left>=pr.left&&nr.right<=pr.right,numberCells:nums,roster:box(document.querySelector('#enrolled-roster')),firstRegistration:box(first),registrationAction:box(button),fullCourseTitle:document.querySelector('#detail-title')?.textContent}}""")
matrix=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=shutil.which('google-chrome'),args=['--no-sandbox'])
    contexts={}
    pages={}
    urls={}
    errors=[]
    for version,refinement in [('before',5),('after',6)]:
        ctx=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
        page=ctx.new_page()
        page.on('pageerror',lambda error,version=version:errors.append({'version':version,'error':str(error)}))
        page.goto('http://127.0.0.1:5840/studies/plain-brief-pottery/refinement-'+str(refinement)+'/app/')
        import_file(page,SOURCE)
        page.locator('[data-action="select-class"][data-id="'+course+'"]').click()
        urls[version]=page.url
        contexts[version]=ctx
        pages[version]=page
    for viewport in [{'width':1440,'height':900},{'width':1024,'height':768},{'width':390,'height':844},{'width':320,'height':568},{'width':390,'height':420}]:
        for version in ['before','after']:
            page=pages[version]
            for doubled in [False,True]:
                page.set_viewport_size(viewport)
                page.goto(urls[version])
                page.evaluate('document.fonts.ready')
                page.locator('#detail-title').wait_for()
                page.locator('.course-pane').evaluate('(e)=>{e.scrollTop=0;e.scrollLeft=0}')
                label=version+'-'+str(viewport['width'])+'x'+str(viewport['height'])+('-2x' if doubled else '')
                font=enlarge(page,OUT/(label+'-fonts.json')) if doubled else {'samples':0,'mismatches':0}
                measured=geometry(page)
                page.screenshot(path=str(OUT/(label+'.png')),full_page=True)
                entry={'version':version,'doubled':doubled,'fonts':font,**measured}
                matrix.append(entry)
                (OUT/'matched-matrix.json').write_text(json.dumps(matrix,ensure_ascii=False,indent=2)+'\n')
                print('MATRIX',version,viewport,doubled,'overflow',measured['horizontalOverflow'],'monthFits',measured['nextMonthInsidePane'],'numberLines',[r['textLines'] for r in measured['numberCells']],flush=True)
    for version in ['before','after']:
        page=pages[version]
        page.set_viewport_size({'width':1440,'height':900})
        page.goto(urls[version])
        result=export_file(page,OUT/(version+'-same-data-export.json'))
        assert result['classes']==original['classes'] and result['demo']==original['demo'] and result['schema']==original['schema']
    page=pages['after']
    page.set_viewport_size({'width':320,'height':568})
    page.goto(urls['after'])
    title_font=enlarge(page,OUT/'long-title-320-fonts.json')
    disclosure=page.locator('.long-course-title')
    title_summary=disclosure.locator('summary')
    collapsed=geometry(page)
    title_summary.focus()
    page.keyboard.press('Enter')
    assert disclosure.get_attribute('open') is not None
    expected_title=next(c['title'] for c in original['classes'] if c['id']==course)
    assert page.locator('#detail-title').inner_text()==expected_title
    title_box=page.locator('#detail-title').evaluate('(e)=>({scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,display:getComputedStyle(e).display,overflow:getComputedStyle(e).overflow})')
    assert title_box['scrollHeight']<=title_box['clientHeight']+1 and title_box['display']=='block'
    page.screenshot(path=str(OUT/'expanded-full-course-title-320-2x.png'),full_page=True)
    expanded=geometry(page)
    title_summary.focus()
    page.keyboard.press('Enter')
    assert disclosure.get_attribute('open') is None
    title_result={'keyboardOpenAndClose':True,'fullTextExact':True,'collapsed':collapsed,'expanded':expanded,'expandedTitleBox':title_box,'fonts':title_font}
    (OUT/'long-title-disclosure.json').write_text(json.dumps(title_result,ensure_ascii=False,indent=2)+'\n')
    page.set_viewport_size({'width':1024,'height':768})
    page.goto(urls['after'])
    font=enlarge(page,OUT/'next-month-1024-fonts.json')
    page.locator('.course-pane').evaluate('(e)=>{e.scrollTop=0;e.scrollLeft=0}')
    before_month=page.locator('#month-label').inner_text()
    month_geometry=geometry(page)
    page.locator('#next-month').click()
    after_month=page.locator('#month-label').inner_text()
    assert before_month!=after_month
    page.locator('#previous-month').click()
    assert page.locator('#month-label').inner_text()==before_month
    page.goto(urls['after'])
    note=page.locator('.person-note').first
    note.locator('summary').click()
    assert note.get_attribute('open') is not None
    full_note=note.locator('.note-preview').inner_text()
    page.screenshot(path=str(OUT/'expanded-authored-note.png'),full_page=True)
    page.set_viewport_size({'width':390,'height':420})
    page.goto(urls['after'])
    page.locator('#add-registration').click()
    page.locator('#modal').wait_for(state='visible')
    authored={'name':'窯後筆記驗證・林雨','phone':'0966000021','note':'手指沿口緣移動時，留下同一道起伏。\n'+('Clay, glaze and the quiet edge — 請保留完整的修坯與釉色筆記。 '*12)}
    for name,value in authored.items():
        field=page.locator('#active-form [name="'+name+'"]')
        field.click()
        field.press('ControlOrMeta+A')
        page.keyboard.insert_text(value)
    page.locator('#submit-form').click()
    page.locator('#modal').wait_for(state='hidden')
    page.get_by_text(authored['name'],exact=True).wait_for()
    after=export_file(page,OUT/'after-new-registration.json')
    created_course=next(c for c in after['classes'] if c['id']==course)
    created=next(p for p in created_course['people'] if p['name']==authored['name'])
    assert all(created[k]==v.strip() for k,v in authored.items()) and created['status']=='waiting'
    remaining=[{**c,'people':[p for p in c['people'] if p['id']!=created['id']]} if c['id']==course else c for c in after['classes']]
    assert remaining==original['classes']
    page.evaluate('navigator.serviceWorker.ready')
    contexts['after'].set_offline(True)
    page.reload()
    page.get_by_text(authored['name'],exact=True).wait_for()
    page.screenshot(path=str(OUT/'offline-authored-registration.png'),full_page=True)
    contexts['after'].set_offline(False)
    fresh=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
    fresh_page=fresh.new_page()
    fresh_page.goto('http://127.0.0.1:5840/studies/plain-brief-pottery/refinement-6/app/')
    import_file(fresh_page,OUT/'after-new-registration.json')
    fresh_data=export_file(fresh_page,OUT/'fresh-reexport.json')
    assert fresh_data['classes']==after['classes']
    fresh_page.locator('[data-action="select-class"][data-id="'+course+'"]').click()
    fresh_page.get_by_text(authored['name'],exact=True).wait_for()
    fresh_page.screenshot(path=str(OUT/'fresh-authored-registration.png'),full_page=True)
    result={'at':datetime.now(timezone.utc).isoformat(),'sameOriginalClassesBeforeAndAfter':True,'originalClassCount':len(original['classes']),'originalPersonCount':sum(len(c['people']) for c in original['classes']),'newRegistration':authored,'newStatus':created['status'],'allPriorRecordsRetained':True,'offlineReadback':True,'freshVisibleImportAndActualDownloadExact':True,'expandedNoteCharacters':len(full_note),'nextMonth':{'before':before_month,'after':after_month,'geometryBeforeClick':month_geometry,'fontMeasurement':font},'runtimeErrors':errors,'matrixStates':len(matrix),'fonts':sum(e['fonts']['samples'] for e in matrix)}
    (OUT/'operations.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    for ctx in contexts.values():ctx.close()
    fresh.close()
    browser.close()
    after_states=[r for r in matrix if r['version']=='after']
    assert all(not r['horizontalOverflow'] and r['nextMonthInsidePane'] and all(n['textLines']==1 for n in r['numberCells']) for r in after_states),after_states
    assert not errors
    print('P6_OPERATIONS_PASS',json.dumps(result,ensure_ascii=False),flush=True)
