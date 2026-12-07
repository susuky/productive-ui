jsfile=W/'candidate/docs/demo/demo.js'
code=jsfile.read_text()
lines=code.splitlines(True)
idx=next(i for i,l in enumerate(lines) if 'id="inbox-start-form"' in l)
line=lines[idx]
a=line.index('<div class="entry-contact">')
b=line.index('<label class="entry-subject">',a)
contact=line[a:b]
line=line[:a]+line[b:]
line=line.replace('</textarea></label></form>', '</textarea></label>'+contact+'</form>')
lines[idx]=line
code=''.join(lines)
old="  const r=trigger.getBoundingClientRect(),gutter=12,top=Math.min(r.bottom+6,innerHeight-72);\n  panel.style.setProperty('--menu-top',Math.max(gutter,top)+'px');\n  panel.style.setProperty('--menu-height',Math.max(48,innerHeight-top-gutter)+'px');"
new="""  const r=trigger.getBoundingClientRect(),gutter=12;
  let top=Math.min(r.bottom+6,innerHeight-72),available=innerHeight-top-gutter;
  if(details.classList.contains('demo-options')){
    const rect=panel.getBoundingClientRect(),height=panel.scrollHeight+rect.height-panel.clientHeight;
    const above=r.top-gutter-6,below=innerHeight-r.bottom-gutter-6;
    const opensAbove=height>below&&above>below;
    available=Math.max(48,opensAbove?above:below);
    top=opensAbove?r.top-6-Math.min(height,available):r.bottom+6;
    panel.style.setProperty('--menu-left',Math.max(gutter,Math.min(r.left,innerWidth-rect.width-gutter))+'px');
  }
  panel.style.setProperty('--menu-top',Math.max(gutter,top)+'px');
  panel.style.setProperty('--menu-height',Math.max(48,available)+'px');"""
assert code.count(old)==1
jsfile.write_text(code.replace(old,new))
cssfile=W/'candidate/docs/demo/evolution.css'
css=cssfile.read_text()
old='max-width:68rem!important;min-height:calc(100dvh - 48px);grid-template-rows:auto auto minmax(18rem,1fr) auto;gap:20px!important'
new='max-width:60rem!important;min-height:0;grid-template-rows:auto auto auto auto;gap:20px!important'
assert css.count(old)==1
css=css.replace(old,new)
old='.entry-message textarea{height:100%;min-height:18rem;flex:1}'
new='.entry-message textarea{height:clamp(12rem,30dvh,20rem);min-height:12rem;flex:none}'
assert css.count(old)==1
css=css.replace(old,new)
old='.entry-message textarea{height:max(12rem,42dvh);min-height:10rem}'
new='.entry-message textarea{height:12rem;min-height:10rem}'
assert css.count(old)==1
css=css.replace(old,new)
css+="""
/* Refinement 53: transfer stays beside its trigger, in the workspace's paper palette. */
.mode-after.design-a .demo-options-panel{left:var(--menu-left,12px);right:auto;width:min(20rem,calc(100vw - 24px));gap:2px;padding:8px;background:#fffcf5;border:1px solid #c9c1b2;border-radius:4px;box-shadow:0 8px 24px #293b361c;color:#293b36}
.mode-after.design-a .demo-options-panel>button{flex:none;appearance:none;border:0;border-radius:2px;background:transparent;color:inherit;font:400 .9375rem/1.5 Manrope,system-ui,sans-serif;padding:10px 12px;cursor:pointer}
.mode-after.design-a .demo-options-panel>button:hover{background:#e9ebdf}
.mode-after.design-a .demo-options-panel>button:focus-visible{outline:2px solid #994c37;outline-offset:-2px;background:#f0eadf}
.mode-after.design-a .demo-options-panel #export-notes{border-top:1px solid #d7cfc2;border-radius:0;margin-top:6px;padding-top:16px}
"""
cssfile.write_text(css)
scctx=ctx.browser.new_context(viewport={'width':1440,'height':900})
sc=scctx.new_page()
sc.goto('http://127.0.0.1:24421/demo/')
sc.wait_for_timeout(300)
sc.screenshot(path=str(E/'stillwork-candidate-cold-v1.png'))
sc.locator('.demo-options>summary').click()
sc.wait_for_timeout(150)
sc.screenshot(path=str(E/'stillwork-candidate-transfer-v1.png'))
record('candidate-transfer-geometry',sc.locator('.demo-options-panel').evaluate("el=>({rect:el.getBoundingClientRect().toJSON(),scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,style:el.getAttribute('style')})"))
for rel in ['docs/demo/sw.js','docs/studies/plain-brief-photography/sw.js','docs/studies/plain-brief-photography/offline.js']:
 print('OFFLINE_SOURCE',rel,(W/'candidate'/rel).read_text())
print('MANRI_ENTRY_ASSET',subprocess.run(['rg','-n','app.js|offline.js|style.css|evolution.css','docs/studies/plain-brief-photography/index.html'],cwd=ROOT,text=True,capture_output=True).stdout)
