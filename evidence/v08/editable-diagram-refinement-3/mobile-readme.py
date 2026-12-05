def diagram_case(w,h):
    p=mobile_ctx.new_page()
    p.set_default_timeout(8000)
    p.set_viewport_size({'width':w,'height':h})
    p.goto('http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/')
    p.get_by_role('button',name='Ask a question',exact=True).tap()
    p.wait_for_timeout(500)
    name=f'{w}x{h}'
    p.screenshot(path=str(DE/(name+'-normal.png')),full_page=True)
    before=p.evaluate("""()=>{window.__fontNodes=[...document.querySelectorAll('*')];window.__fontBase=window.__fontNodes.map((e,i)=>({i,tag:e.tagName,text:(e.innerText||'').slice(0,80),font:getComputedStyle(e).fontSize}));return window.__fontBase}""")
    (DE/(name+'-fonts-before.json')).write_text(json.dumps(before,indent=2))
    p.evaluate("""()=>window.__fontNodes.forEach((e,i)=>e.style.setProperty('font-size',(parseFloat(window.__fontBase[i].font)*2)+'px','important'))""")
    p.wait_for_timeout(400)
    after=p.evaluate("""()=>window.__fontNodes.map((e,i)=>({i,tag:e.tagName,before:window.__fontBase[i].font,after:getComputedStyle(e).fontSize}))""")
    (DE/(name+'-fonts-after.json')).write_text(json.dumps(after,indent=2))
    p.screenshot(path=str(DE/(name+'-font2x.png')),full_page=True)
    summary=p.locator('.native-menu summary')
    summary.tap()
    p.wait_for_timeout(200)
    p.screenshot(path=str(DE/(name+'-font2x-menu.png')))
    metrics={key:meter(p,loc) for key,loc in [('summary',summary),('download',p.get_by_role('link',name='Download Excalidraw',exact=True)),('editor',p.get_by_role('link',name='Open editor ↗',exact=True)),('svg',p.get_by_role('link',name='SVG',exact=True))]}
    with p.expect_download() as d:p.get_by_role('link',name='Download Excalidraw',exact=True).tap()
    d.value.save_as(str(DE/(name+'-native.excalidraw')))
    if w==320:
        with p.expect_popup() as pop:p.get_by_role('link',name='Open editor ↗',exact=True).tap()
        editpop=pop.value
        editpop.wait_for_load_state('domcontentloaded')
        metrics['opened_editor_url']=editpop.url
        editpop.close()
    p.keyboard.press('Escape')
    metrics['escape_closed_menu']=not p.locator('.native-menu').evaluate('(e)=>e.open')
    with p.expect_download() as d:p.get_by_role('link',name='SVG',exact=True).tap()
    d.value.save_as(str(DE/(name+'-diagram.svg')))
    metrics['downloaded_native_elements']=len(json.loads((DE/(name+'-native.excalidraw')).read_text())['elements'])
    metrics['overflow']=p.evaluate('document.documentElement.scrollWidth-innerWidth')
    metrics['audit']=p.evaluate(audit_js+'; auditInterface({root:"body",minTextPx:12,targetPx:24})')
    (DE/(name+'-results.json')).write_text(json.dumps(metrics,indent=2)+'\n')
    print('DIAGRAM MOBILE',name,{key:value['primaryText']['bounds'] for key,value in metrics.items() if isinstance(value,dict) and 'primaryText' in value},metrics['overflow'],metrics['escape_closed_menu'])
    p.close()
for dim in [(390,844),(320,568),(390,480)]:diagram_case(*dim)
readme="""# Document Reader architecture

![Document Reader architecture](document-reader.svg)

[Edit the architecture](document-reader.excalidraw)
"""
(DE/'README.md').write_text(readme)
template='<!doctype html><html lang="en"><meta charset="utf-8"><title>Document Reader README</title><style>body{font:16px/1.5 Arial;margin:32px;color:#182b30}main{width:680px}h1{font-size:28px;border-bottom:1px solid #d5d9dc;padding-bottom:10px}img{width:680px;height:auto;display:block}a{color:#0969da}</style><main><h1>Document Reader architecture</h1><img alt="Document Reader architecture" src="__SOURCE__"><p><a href="document-reader.excalidraw">Edit the architecture</a></p></main>'
for kind,source in [('before','../mature-and-diagram-cold-15/document-reader.svg'),('after','document-reader.svg')]:
    file=DE/('readme-'+kind+'.html')
    file.write_text(template.replace('__SOURCE__',source))
    preview=ctx.new_page()
    preview.set_viewport_size({'width':900,'height':1100})
    preview.goto(file.as_uri())
    preview.wait_for_timeout(250)
    print('README',kind,preview.locator('img').evaluate('(e)=>({complete:e.complete,naturalWidth:e.naturalWidth,width:e.getBoundingClientRect().width})'))
    preview.screenshot(path=str(DE/('readme-680-'+kind+'.png')),full_page=True)
    preview.close()
