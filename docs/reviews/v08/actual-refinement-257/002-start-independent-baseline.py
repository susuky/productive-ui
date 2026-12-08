from pathlib import Path
import json,os,subprocess,socket,time,urllib.request
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257';E=R/'evidence/v08/actual-refinement-257'
helper=(R/'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py').read_text()
helper=helper.replace("parser.add_argument('--backend-root', type=Path, default=Path('/home/nvidia/ping/training-atlas'))","parser.add_argument('--backend-root', type=Path, required=True)")
helper=helper.replace("args=parser.parse_args()","args=parser.parse_args()\nassert args.backend_root.resolve() == Path('/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-257/atlas-source').resolve()")
helper=helper.replace("['node','--experimental-transform-types'","['/home/nvidia/.nvm/versions/node/v24.15.0/bin/node','--experimental-transform-types'")
(D/'start-private-atlas.py').write_text(helper)
for port in [25220,25221]:
 with socket.socket() as sock: assert sock.connect_ex(('127.0.0.1',port))!=0
server=subprocess.Popen(['python3',str(D/'start-private-atlas.py'),'--dist',str(W/'baseline-dist'),'--state',str(W/'baseline-state'),'--port','25220','--backend-root',str(W/'atlas-source')],stdout=(W/'baseline-launch.log').open('w'),stderr=subprocess.STDOUT,start_new_session=True)
chrome=subprocess.Popen(['/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=25221','--user-data-dir='+str(W/'baseline-profile'),'about:blank'],stdout=(W/'baseline-browser.log').open('w'),stderr=subprocess.STDOUT,start_new_session=True)
out={'server':server.pid,'browser':chrome.pid,'origin':'http://127.0.0.1:25220','cdp':'http://127.0.0.1:25221'}
(W/'baseline-processes.json').write_text(json.dumps(out,indent=2))
for url in [out['origin'],out['cdp']+'/json/version']:
 for i in range(100):
  try:
   with urllib.request.urlopen(url,timeout=2) as response: assert response.status==200
   break
  except Exception:
   if server.poll() is not None: raise RuntimeError('Owned server exited; inspect its private log')
   time.sleep(.1)
 else: raise RuntimeError('Owned runtime readiness timeout')
print(json.dumps(out))
