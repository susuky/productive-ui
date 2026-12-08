from pathlib import Path
import json,subprocess,socket,time,urllib.request
R=Path('/home/nvidia/ping/productive-ui');W=R/'.artifacts/actual-refinement-257';D=R/'docs/reviews/v08/actual-refinement-257'
for port in [25222,25223]:
 with socket.socket() as sock: assert sock.connect_ex(('127.0.0.1',port))!=0
s=subprocess.Popen(['python3',str(D/'start-private-atlas.py'),'--dist',str(W/'atlas-dist'),'--state',str(W/'candidate-state'),'--port','25222','--backend-root',str(W/'atlas-source')],stdout=(W/'candidate-launch.log').open('w'),stderr=subprocess.STDOUT,start_new_session=True)
b=subprocess.Popen(['/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=25223','--user-data-dir='+str(W/'candidate-profile'),'about:blank'],stdout=(W/'candidate-browser.log').open('w'),stderr=subprocess.STDOUT,start_new_session=True)
out={'server':s.pid,'browser':b.pid,'origin':'http://127.0.0.1:25222','cdp':'http://127.0.0.1:25223'}
(W/'candidate-processes.json').write_text(json.dumps(out,indent=2))
for u in [out['origin'],out['cdp']+'/json/version']:
 for i in range(100):
  try:
   with urllib.request.urlopen(u,timeout=2) as response: assert response.status==200
   break
  except Exception:
   if s.poll() is not None: raise RuntimeError('Owned server exited')
   time.sleep(.1)
 else: raise RuntimeError('Owned runtime readiness timeout')
print(json.dumps(out))
