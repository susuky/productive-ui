from pathlib import Path
import json, re, subprocess, urllib.request
from playwright.sync_api import sync_playwright
ROOT=Path('/home/nvidia/ping/productive-ui')
I11=ROOT/'docs/studies/squoosh/v08/iteration-11'
R3=ROOT/'docs/studies/editable-diagram/refinement-3'
SE=ROOT/'evidence/v08/squoosh-iteration-11'
DE=ROOT/'evidence/v08/editable-diagram-refinement-3'
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    context=browser.new_context(viewport={'width':1440,'height':1000})
    page=context.new_page()
    page.goto('http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/')
    page.wait_for_load_state('networkidle')
    summary=page.locator('.native-menu summary')
    summary.focus()
    page.keyboard.press('Enter')
    result={'enter_opens':page.locator('.native-menu').evaluate('(el)=>el.open')}
    page.keyboard.press('Tab')
    result['first_tab']=page.evaluate('document.activeElement.textContent.trim()')
    page.keyboard.press('Tab')
    result['second_tab']=page.evaluate('document.activeElement.textContent.trim()')
    page.keyboard.press('Escape')
    result['escape_closes']=not page.locator('.native-menu').evaluate('(el)=>el.open')
    result['escape_focus_returns']=summary.evaluate('(el)=>document.activeElement===el')
    summary.click()
    page.locator('h1').click()
    result['outside_click_closes']=not page.locator('.native-menu').evaluate('(el)=>el.open')
    (DE/'keyboard-results.json').write_text(json.dumps(result,indent=2)+'\n')
    browser.close()
assert result['enter_opens'] and result['escape_closes'] and result['escape_focus_returns'] and result['outside_click_closes']
assert result['first_tab']=='Download file' and result['second_tab']=='Open editor ↗',result
print('KEYBOARD',json.dumps(result))
script=re.search(r'<script>(.*?)</script>',(R3/'output/index.html').read_text(),re.S).group(1)
(DE/'preview-script.js').write_text(script)
js_check=subprocess.run(['node','--check',str(DE/'preview-script.js')],capture_output=True,text=True)
compile_results=[]
for file in [I11/'prepare-candidate.py',I11/'serve.py',R3/'source/build-diagram.py',R3/'source/composition.py']:
    compile(file.read_text(),str(file),'exec')
    compile_results.append(str(file.relative_to(ROOT)))
health={}
for name,url in [('squoosh10','http://127.0.0.1:5934/'),('squoosh11','http://127.0.0.1:5944/'),('diagram3','http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/')]:
    with urllib.request.urlopen(url,timeout=4) as response:health[name]={'status':response.status}
checks={'python_compile':compile_results,'node_check':{'exit_code':js_check.returncode,'stdout':js_check.stdout,'stderr':js_check.stderr},'http':health}
(DE/'syntax-and-health.json').write_text(json.dumps(checks,indent=2)+'\n')
assert js_check.returncode==0
controls={}
for case in ['before-390x844','after-390x844','after-320x568','after-390x480']:
    raw=json.loads((SE/(case+'-results.json')).read_text())
    records={}
    for name,value in raw['controls'].items():
        v=value.get('after_scroll',value)
        if 'primaryText' in v:
            records[name]={'font_size_px':v['primaryText']['fontSizePx'],**v['primaryText']['bounds']}
    controls[case]={'controls':records,'downloads':raw['downloads'],'format_tap_focused_select':raw.get('format_tap_focused_select'),'close_returned_to_upload':raw.get('close_returned_to_upload'),'light_pressed':raw.get('light_pressed'),'pixelated_pressed':raw.get('pixelated_pressed'),'font_method':raw.get('font_method'),'dynamic_font_method':raw.get('dynamic_font_method')}
(SE/'required-control-matrix.json').write_text(json.dumps(controls,indent=2)+'\n')
print('SYNTAX_AND_HEALTH',json.dumps(checks))
for case,value in controls.items():
    print('CONTROL_SUMMARY',case,json.dumps({name:{'bounds':[x['width'],x['height']],'visible':[x['visibleWidth'],x['visibleHeight']],'hit':[x['hitTest']['reachablePoints'],x['hitTest']['sampleCount']]} for name,x in value['controls'].items()}))
print('MOBILE_DOWNLOADS',json.dumps({k:v['downloads'] for k,v in controls.items()}))
print('PROBE_SCROLL_EXCERPT',(SE/'matched-mobile.py').read_text()[:2200])
print('DESKTOP_RECORD',(SE/'desktop-final-results.json').read_text())
print('ZOOM_RECORD',(SE/'desktop-zoom-final.json').read_text())
print('DONE')
