from pathlib import Path
import json, shutil, subprocess
base=R/'docs/studies/editable-diagram/refinement-2'
target=R/'docs/studies/editable-diagram/refinement-3'
(target/'source').mkdir(parents=True,exist_ok=True)
(target/'output').mkdir(parents=True,exist_ok=True)
for name in ['composition.py','build-diagram.py']:
    shutil.copy2(base/'source'/name,target/'source'/name)
metrics=json.loads((base/'output/native-text-metrics.json').read_text())
heading='02   Ask & cite · same API, web app & index'
measure_page=ctx.new_page()
metrics['answer-step']=measure_page.evaluate("""text=>{const c=document.createElement('canvas').getContext('2d');c.font='26px Arial';return c.measureText(text).width}""",heading)
measure_page.close()
(target/'output/native-text-metrics.json').write_text(json.dumps(metrics,indent=2)+'\n')
p=target/'source/composition.py'
s=p.read_text().replace("ROOT=Path('docs/studies/editable-diagram/refinement-2')","ROOT=Path('docs/studies/editable-diagram/refinement-3')")
s=s.replace("TMP=ROOT/'evidence/prototypes'","TMP=Path('evidence/v08/editable-diagram-refinement-3/prototypes')")
s=s.replace("'02   Ask a selected document'",repr(heading))
old="'points':[[495,200],[495,240],[350,240],[10,240],[10,375],[40,375]],'flows':['upload','ask']"
assert old in s
s=s.replace(old,"'points':[[495,200],[495,240],[350,240],[10,240],[10,375],[40,375]],'flows':['upload']")
p.write_text(s)
p=target/'source/build-diagram.py'
s=p.read_text()
old='<a href="document-reader.excalidraw" download aria-label="Download Excalidraw">Excalidraw</a>'
new='<details class="native-menu"><summary>Excalidraw <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="native-actions"><a href="document-reader.excalidraw" download aria-label="Download Excalidraw">Download file</a><a href="https://excalidraw.com/" target="_blank" rel="noopener">Open editor ↗</a></div></details>'
assert old in s
s=s.replace(old,new)
s=s.replace('.downloads a:first-child{background:#183a3b;color:#fff;border-color:#183a3b}','')
css="""
.native-menu{position:relative;max-width:100%}.native-menu summary{list-style:none;display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 13px;border:1px solid #183a3b;border-radius:7px;background:#183a3b;color:#fff;cursor:pointer;overflow-wrap:anywhere}.native-menu summary::-webkit-details-marker{display:none}.native-menu summary svg{flex:none}.native-menu summary:focus-visible{outline:3px solid #9b681d;outline-offset:3px}.native-menu[open] summary svg{transform:rotate(180deg)}.native-actions{position:absolute;right:0;top:calc(100% + 6px);z-index:20;display:flex;flex-direction:column;width:max-content;min-width:180px;max-width:calc(100vw - 32px);padding:5px;background:white;border:1px solid #aabbb2;border-radius:8px;box-shadow:0 8px 24px #183a3b24}.downloads .native-actions a{display:flex;align-items:center;min-height:44px;padding:9px 12px;border:0;border-radius:4px;white-space:normal}.native-actions a:hover,.native-actions a:focus-visible{background:#e7f0e9}.downloads{min-width:0}.downloads>a{min-height:44px;display:flex;align-items:center}@media(max-width:760px){.native-menu summary{font-size:.8125rem;padding:8px}.native-actions{left:0;right:auto}.downloads .native-actions a{font-size:.9375rem}}
"""
s=s.replace('</style></head>',css+'</style></head>')
js="""
const nativeMenu=document.querySelector('.native-menu');
document.addEventListener('click',event=>{if(!nativeMenu.contains(event.target))nativeMenu.open=false});
nativeMenu.addEventListener('keydown',event=>{if(event.key==='Escape'){nativeMenu.open=false;nativeMenu.querySelector('summary').focus()}});
"""
s=s.replace("showPath('all');",js+"\nshowPath('all');")
p.write_text(s)
result=subprocess.run(['/home/nvidia/miniforge3/bin/python',str(target/'source/build-diagram.py')],cwd=R,capture_output=True,text=True)
print('Diagram build',result.returncode,result.stdout,result.stderr)
print('New heading measured width',metrics['answer-step'])
assert result.returncode==0
