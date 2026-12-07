"""Focused compiled-toolbar checks on the existing native149 fixture."""
from pathlib import Path
from datetime import datetime, timezone
import json
def verify_toolbar(page,evidence):
    e=Path(evidence)
    scripts=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-evolution-155/scripts')
    rows=[]
    for width,height in [(1440,960),(390,480),(320,568)]:
        label=f'current-reuse-{width}x{height}-text2'
        page.set_viewport_size({'width':width,'height':height})
        page.reload(wait_until='domcontentloaded')
        page.locator('main input[name=weight]').first.wait_for(state='visible')
        page.get_by_role('button',name='重用與更多操作',exact=True).click()
        page.evaluate((scripts/'text200.js').read_text())
        page.wait_for_timeout(180)
        audit=page.evaluate((scripts/'font-audit.js').read_text())
        geometry=page.locator('.workout-secondary-actions').evaluate("""(e)=>{
            const box=x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
            return {viewport:{width:innerWidth,height:innerHeight},menu:box(e),scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,
              rootOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
              controls:[...e.querySelectorAll('button,a,summary')].filter(x=>x.checkVisibility()).map(x=>({text:x.innerText,aria:x.getAttribute('aria-label'),...box(x)}))};
        }""")
        (e/(label+'-font-audit.json')).write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n')
        (e/(label+'-geometry.json')).write_text(json.dumps(geometry,ensure_ascii=False,indent=2)+'\n')
        page.screenshot(path=str(e/(label+'.png')))
        page.get_by_role('button',name='刪除訓練',exact=True).scroll_into_view_if_needed()
        last=page.get_by_role('button',name='刪除訓練',exact=True).bounding_box()
        page.screenshot(path=str(e/(label+'-last-control.png')))
        page.keyboard.press('Escape')
        closed=page.get_by_role('button',name='重用與更多操作',exact=True).get_attribute('aria-expanded')=='false'
        row={'label':label,'menu':geometry['menu'],'rootOverflow':geometry['rootOverflow'],
             'mismatches':len(audit['mismatches']),'uncovered':len(audit['uncovered']),
             'lastControl':last,'escapeCloses':closed,
             'allControlLabelsHorizontallyInside':all(x['x']>=geometry['menu']['x'] and x['right']<=geometry['menu']['right'] for x in geometry['controls'])}
        rows.append(row)
        (e/'current-toolbar-verification.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'rows':rows},ensure_ascii=False,indent=2)+'\n')
        print('CURRENT_TOOLBAR',json.dumps(row,ensure_ascii=False),flush=True)
        assert row['rootOverflow']==0 and row['mismatches']==0 and row['uncovered']==0 and closed,row
        assert row['menu']['x']>=0 and row['menu']['right']<=width and row['menu']['bottom']<=height,row
        assert row['allControlLabelsHorizontallyInside'],row
        assert last['y']>=0 and last['y']+last['height']<=height,row
    return rows
