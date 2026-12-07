"""Capture the integrated Atlas build after importing the complete native149 fixture.
Call capture_integrated_atlas(page, evidence_dir) with an authenticated Playwright
page containing that fixture. Font enlargement uses a head stylesheet and audits
every rendered descendant; it never mutates React-owned attributes or text.
"""
from pathlib import Path
import json
from datetime import datetime, timezone

def capture_integrated_atlas(page, evidence_dir):
    root=Path('/home/nvidia/ping/productive-ui')
    target=Path(evidence_dir)
    scripts=root/'docs/reviews/v08/kanso-evolution-155/scripts'
    expected='週一全身力量與跑姿穩定：前蹲、單腳髖鉸鏈、划船與核心整合，保留兩次餘裕的漸進訓練紀錄'
    page.get_by_role('link',name='訓練',exact=True).first.click()
    page.get_by_text(expected,exact=True).click()
    page.locator('main h1').wait_for(state='visible')
    observations=[]
    geometry_js="""() => {
      const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
      const main=document.querySelector('main');
      return {viewport:{width:innerWidth,height:innerHeight},
        rootFont:getComputedStyle(document.documentElement).fontSize,
        zoom:getComputedStyle(document.documentElement).zoom,
        overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
        title:main.querySelector('h1')?.textContent,titleBox:box(main.querySelector('h1')),
        main:box(main),firstInput:box(main.querySelector('input[name=weight]')),
        setRegions:[...main.querySelectorAll('[role=region]')].map(e=>({label:e.getAttribute('aria-label'),...box(e)})),
        inputs:[...main.querySelectorAll('input')].slice(0,12).map(e=>({name:e.name,value:e.value,...box(e)}))};
    }"""
    for width,height,double in [(1440,960,False),(1440,960,True),(390,480,False),(390,480,True),(320,568,True)]:
        label=f'actual-record-{width}x{height}-text{2 if double else 1}'
        page.set_viewport_size({'width':width,'height':height})
        page.reload(wait_until='domcontentloaded')
        page.locator('main input[name=weight]').first.wait_for(state='visible')
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(180)
        page.evaluate('window.scrollTo(0,0)')
        page.mouse.move(0,0)
        if double:
            page.evaluate((scripts/'text200.js').read_text())
        page.wait_for_timeout(180)
        geometry=page.evaluate(geometry_js)
        audit=page.evaluate((scripts/'font-audit.js').read_text()) if double else None
        for suffix,value in [('geometry',geometry),('font-audit',audit)]:
            if value is not None:(target/(label+'-'+suffix+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
        page.screenshot(path=str(target/(label+'.png')))
        item={'label':label,'viewport':geometry['viewport'],'doubleText':double,
          'titleExact':geometry['title']==expected,'rootOverflow':geometry['overflow'],
          'firstInput':geometry['firstInput'],'fontMismatches':len(audit['mismatches']) if audit else None,
          'fontUncovered':len(audit['uncovered']) if audit else None}
        observations.append(item)
        (target/'actual-ui-observations.json').write_text(json.dumps(observations,ensure_ascii=False,indent=2)+'\n')
        print('ATLAS_ACTUAL_UI',json.dumps(item,ensure_ascii=False),flush=True)
        assert item['titleExact'] and item['rootOverflow']==0,item
        if audit:assert not audit['mismatches'] and not audit['uncovered'],item
    result={'at':datetime.now(timezone.utc).isoformat(),'passed':True,
      'build':str(root/'.artifacts/release-integration-157/dist-integrated-actual'),
      'nativeFixture':str(root/'evidence/v08/atlas-evolution-153/original-whole-149.atlas'),
      'observations':observations}
    (target/'actual-ui-verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    return result
