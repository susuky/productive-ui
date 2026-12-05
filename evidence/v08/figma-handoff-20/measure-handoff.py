def measure_handoff(before, after, out):
    results=[]
    probe="""() => {const es=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement);const before=es.map((e,i)=>{const c=getComputedStyle(e);return {index:i,tag:e.tagName,font:parseFloat(c.fontSize),line:c.lineHeight}});for(const r of before){const e=es[r.index];if(Number.isFinite(r.font))e.style.setProperty('font-size',r.font*2+'px','important');if(r.line!=='normal'&&Number.isFinite(parseFloat(r.line)))e.style.setProperty('line-height',parseFloat(r.line)*2+'px','important');}return before.map(r=>{const c=getComputedStyle(es[r.index]);return {...r,afterFont:parseFloat(c.fontSize),afterLine:c.lineHeight,fontRatio:parseFloat(c.fontSize)/r.font,lineRatio:r.line!=='normal'?parseFloat(c.lineHeight)/parseFloat(r.line):null}})}"""
    for w,h in [(1440,900),(1024,768),(390,640),(320,568),(390,420)]:
        for enlarged in [False,True]:
            for version,p in [('before',before),('after',after)]:
                p.set_viewport_size({'width':w,'height':h});p.reload()
                p.locator('#listTitle').wait_for(state='visible')
                p.evaluate('document.fonts.ready.then(()=>true)')
                p.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
                fonts=p.evaluate(probe) if enlarged else []
                p.evaluate('window.scrollTo(0,0)')
                record=p.locator('#noteList').evaluate("""e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,token:getComputedStyle(document.documentElement).getPropertyValue('--space-row').trim(),records:[...e.querySelectorAll('.archive-note,button.note')].filter(n=>!n.closest('.archive-note')||n.matches('.archive-note')).map(n=>({id:n.dataset.record||n.dataset.open,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height})),buttons:[...e.querySelectorAll('.archive-restore')].map(n=>({name:n.getAttribute('aria-label'),width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height,color:getComputedStyle(n).color,background:getComputedStyle(n).backgroundColor}))})""")
                name=f'{version}-{w}x{h}'+('-2x' if enlarged else '')
                p.screenshot(path=str(out/(name+'.png')),full_page=True)
                mismatches=[r for r in fonts if abs(r['fontRatio']-2)>.025 or r['lineRatio'] is not None and abs(r['lineRatio']-2)>.025]
                result={'version':version,'viewport':{'width':w,'height':h},'enlarged':enlarged,'rendered':record,'fontSamples':len(fonts),'mismatches':mismatches}
                if fonts:(out/(name+'-fonts.json')).write_text(json.dumps(fonts,ensure_ascii=False,indent=2))
                results.append(result)
    (out/'matched-matrix.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    print('HANDOFF_MATCHED_MATRIX',len(results),'fontSamples',sum(x['fontSamples'] for x in results),'mismatches',sum(len(x['mismatches']) for x in results),'overflow',[(x['version'],x['viewport'],x['enlarged'],x['rendered']['scrollWidth']) for x in results if x['rendered']['scrollWidth']>x['rendered']['clientWidth']])
