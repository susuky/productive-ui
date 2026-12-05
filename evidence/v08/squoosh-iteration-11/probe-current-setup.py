SE=R/'evidence/v08/squoosh-iteration-11'
SE.mkdir(parents=True,exist_ok=True)
audit_js=(R/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function','function')
meter_js=(R/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export function','function')
(SE/'audit-interface-used.js').write_text(audit_js)
(SE/'measure-workspace-used.js').write_text(meter_js)
def prepare_mobile(port,w=390,h=844):
    p=mobile_ctx.new_page()
    p.set_default_timeout(7000)
    p.set_viewport_size({'width':w,'height':h})
    p.goto('http://127.0.0.1:'+str(port)+'/',wait_until='networkidle')
    p.locator('input[type=file]').set_input_files(str(E/'graphic-alpha.png'))
    p.wait_for_timeout(1400)
    dismiss=p.get_by_role('button',name='dismiss',exact=True)
    if dismiss.count() and dismiss.is_visible():dismiss.tap()
    p.get_by_role('button',name='MozJPEG settings',exact=True).tap()
    p.get_by_role('combobox',name='Compression format',exact=True).last.select_option(label='WebP')
    p.wait_for_timeout(1000)
    p.get_by_role('spinbutton',name='Quality:',exact=True).fill('70')
    p.keyboard.press('Tab')
    p.get_by_role('button',name='Edit image',exact=True).tap()
    p.locator('label').filter(has_text=re.compile('^Resize$')).click()
    p.get_by_role('spinbutton',name='Width:',exact=True).fill('480')
    p.keyboard.press('Tab')
    p.wait_for_timeout(1200)
    return p
def font2(p,name):
    before=p.evaluate("""() => { window.__fontNodes=Array.from(document.querySelectorAll('*'));window.__fontBase=window.__fontNodes.map((e,i)=>({i,tag:e.tagName,text:(e.innerText||'').slice(0,80),font:getComputedStyle(e).fontSize,inline:e.style.fontSize,priority:e.style.getPropertyPriority('font-size')}));return window.__fontBase; }""")
    (SE/(name+'-fonts-before.json')).write_text(json.dumps(before,indent=2))
    p.evaluate("""() => window.__fontNodes.forEach((e,i)=>e.style.setProperty('font-size',(parseFloat(window.__fontBase[i].font)*2)+'px','important'))""")
    p.wait_for_timeout(500)
    after=p.evaluate("""()=>window.__fontNodes.map((e,i)=>({i,tag:e.tagName,text:(e.innerText||'').slice(0,80),before:window.__fontBase[i].font,after:getComputedStyle(e).fontSize,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}}))""")
    (SE/(name+'-fonts-after.json')).write_text(json.dumps(after,indent=2))
    return after
def meter(p,loc):
    loc.evaluate("(e)=>{e.dataset.probeTarget='true'}")
    value=p.evaluate(meter_js+"""; measureWorkspace({workspace:'body',records:'[data-probe-target]',text:'[data-probe-target]'})""")
    loc.evaluate("(e)=>delete e.dataset.probeTarget")
    return value
