import sys,json,traceback,os,time,re,subprocess,shutil,difflib,builtins
sys.dont_write_bytecode=True
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/mature-and-diagram-cold-15'
D=R/'docs/reviews/v08/mature-and-diagram-cold-15'
SE=R/'evidence/v08/squoosh-iteration-11'
DE=R/'evidence/v08/editable-diagram-refinement-3'
C=SE/'runtime'
S=R/'.artifacts/v08/squoosh-iteration-10-after'
origprint=builtins.print
log=(E/'session-log-continued.txt').open('a',encoding='utf-8')
def print(*a,**kw):
    origprint(*a,**kw)
    origprint(*a,file=log,flush=True)
P=sync_playwright().start()
browser=P.chromium.launch(channel='chrome',headless=True)
ctx=browser.new_context(viewport={'width':1440,'height':1000},accept_downloads=True)
mobile_ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1,accept_downloads=True)
setup=(SE/'probe-current-setup.py').read_text()
setup=setup.replace("(R/'skills/productive-ui/scripts/audit-interface.mjs').read_text()","(SE/'audit-interface-used.js').read_text()")
setup=setup.replace("(R/'skills/productive-ui/scripts/measure-workspace.mjs').read_text()","(SE/'measure-workspace-used.js').read_text()")
exec(setup)
def restore_fonts(p):
    p.evaluate("""()=>window.__fontNodes.forEach((e,i)=>{const s=window.__fontBase[i];if(s.inline)e.style.setProperty('font-size',s.inline,s.priority);else e.style.removeProperty('font-size')})""")
exec((SE/'matched-mobile.py').read_text())
print('READY FINISH WORKER',flush=True)
for line in sys.stdin:
    try:
        x=json.loads(line)
        if x.get('quit'):break
        exec(x['code'],globals())
    except Exception as e:print(json.dumps({'error':str(e),'trace':traceback.format_exc()}),flush=True)
    print('DONE',flush=True)
browser.close();P.stop()
print('CLOSED',flush=True)
