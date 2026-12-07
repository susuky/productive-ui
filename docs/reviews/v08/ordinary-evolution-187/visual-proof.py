TRUE2X=r"""() => {
 const old=document.getElementById('proof-true-2x');if(old)old.remove();
 const rootBefore=getComputedStyle(document.documentElement).fontSize;
 function selector(e){if(e.id)return '#'+CSS.escape(e.id);if(e===document.body)return 'body';return selector(e.parentElement)+'>'+e.localName+':nth-child('+(Array.from(e.parentElement.children).indexOf(e)+1)+')';}
 const rows=[document.body,...document.body.querySelectorAll('*')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{const s=getComputedStyle(e);return {e,selector:selector(e),font:parseFloat(s.fontSize),lineHeight:s.lineHeight,finiteLineHeight:Number.isFinite(parseFloat(s.lineHeight))};});
 const style=document.createElement('style');style.id='proof-true-2x';
 style.textContent=rows.map(r=>r.selector+'{font-size:'+(r.font*2)+'px!important;'+(r.finiteLineHeight?'line-height:'+(parseFloat(r.lineHeight)*2)+'px!important;':'')+'}').join('\n');
 document.head.append(style);
 const measured=rows.map(r=>{const s=getComputedStyle(r.e);return {selector:r.selector,fontBefore:r.font,fontAfter:parseFloat(s.fontSize),lineHeightBefore:r.lineHeight,lineHeightAfter:s.lineHeight,finiteLineHeight:r.finiteLineHeight};});
 return {method:'Head stylesheet; every rendered element font-size and every finite line-height doubled from its own baseline; no root-font or zoom change.',rootBefore,rootAfter:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,bodyZoom:getComputedStyle(document.body).zoom,rows:measured};
}"""
GEOMETRY=r"""() => {
 const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right};};
 return {viewport:{width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth},rootFont:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,header:rect(document.querySelector('.inquiry-heading')),footer:rect(document.querySelector('.site-footer')),fields:Object.fromEntries(['purpose','notes','contact'].map(id=>[id,{rect:rect(document.getElementById(id)),value:document.getElementById(id).value}])),summary:Array.from(document.querySelectorAll('.summary-line')).map(e=>{const label=e.querySelector('span'),value=e.querySelector('strong'),range=document.createRange();range.selectNodeContents(label);return {label:label.textContent,value:value.textContent,labelLineRects:Array.from(range.getClientRects()).map(r=>({x:r.x,y:r.y,width:r.width,height:r.height})),labelRect:rect(label),valueRect:rect(value)};}),hero:{image:rect(document.querySelector('.hero-photo img')),source:document.querySelector('.hero-photo img').getAttribute('src'),position:getComputedStyle(document.querySelector('.hero-photo img')).objectPosition}};
}"""
def apply_true2x(page,prefix):
    measure=page.evaluate(TRUE2X)
    assert measure['rootBefore']==measure['rootAfter']=='16px',prefix
    assert measure['zoom']==measure['bodyZoom']=='1',prefix
    mismatches=[]
    for row in measure['rows']:
        if abs(row['fontAfter']-row['fontBefore']*2)>.03:mismatches.append(row)
        if row['finiteLineHeight'] and abs(float(row['lineHeightAfter'].removesuffix('px'))-float(row['lineHeightBefore'].removesuffix('px'))*2)>.03:mismatches.append(row)
    measure['mismatches']=mismatches
    save_json('measurements/'+prefix+'-font-values.json',measure)
    assert not mismatches,(prefix,mismatches[:5])
    page.wait_for_timeout(200)
    return len(measure['rows'])
def visual_case(page,prefix,scene,width,height,double):
    base=page.url.split('#')[0]
    page.set_viewport_size({'width':width,'height':height})
    page.goto(base+('#inquiry' if scene=='inquiry' else '#home'),wait_until='networkidle')
    page.reload(wait_until='networkidle')
    page.evaluate('document.fonts.ready')
    case=f'{prefix}-{scene}-{width}x{height}-'+('2x' if double else '1x')
    count=apply_true2x(page,case) if double else 0
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    screenshot(page,case+'.jpg')
    geometry=page.evaluate(GEOMETRY)
    save_json('measurements/'+case+'-geometry.json',geometry)
    assert geometry['viewport']['scrollWidth']<=width+1,(case,'horizontal overflow',geometry['viewport'])
    assert geometry['rootFont']=='16px' and geometry['zoom']=='1'
    return {'case':case,'fontNodes':count,'geometry':{'viewport':geometry['viewport'],'summary':geometry['summary']},'image':'screens/'+case+'.jpg'}
def visual_matrix(page,prefix):
    records=[]
    for width,height in [(1440,1000),(390,844),(320,568),(390,480)]:
        for double in [False,True]:
            for scene in ['home','inquiry']:
                records.append(visual_case(page,prefix,scene,width,height,double))
    save_json('measurements/'+prefix+'-visual-matrix.json',records)
    return records
def keyboard_walk(page,prefix,width,height,double=True):
    visual_case(page,prefix+'-keyboard','inquiry',width,height,double)
    findings=[];seen=set()
    for i in range(100):
        page.keyboard.press('Tab');page.wait_for_timeout(500)
        current=page.evaluate("""()=>{
         const a=document.activeElement,r=a.getBoundingClientRect(),h=document.querySelector('.inquiry-heading').getBoundingClientRect(),f=document.querySelector('.site-footer').getBoundingClientRect();
         return {id:a.id,tag:a.tagName,name:a.getAttribute('aria-label')||a.textContent,value:'value'in a?a.value:null,rect:{top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height},headerBottom:h.bottom,footerTop:f.top,viewportHeight:innerHeight,viewportWidth:innerWidth};
        }""")
        current['step']=i
        current['wholeControlVisible']=current['rect']['top']>=current['headerBottom']-1 and current['rect']['bottom']<=height+1
        findings.append(current)
        if current['id'] in ['purpose','notes','contact']:
            seen.add(current['id']);screenshot(page,prefix+'-'+current['id']+f'-focus-{width}x{height}.jpg')
        if current['id']=='contact':break
    save_json('measurements/'+prefix+f'-keyboard-{width}x{height}.json',{'steps':findings,'wholeLongFieldsVisible':all(v['wholeControlVisible'] for v in findings if v['id'] in ['purpose','notes','contact']),'seen':sorted(seen)})
    assert seen=={'purpose','notes','contact'},(prefix,seen)
    assert all(v['wholeControlVisible'] for v in findings if v['id'] in seen),(prefix,[v for v in findings if v['id'] in seen and not v['wholeControlVisible']])
    return {'steps':len(findings),'fields':sorted(seen),'wholeLongFieldsVisible':True}
