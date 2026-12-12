from pathlib import Path
import subprocess,urllib.request,time,json,datetime
p=subprocess.Popen(['python3','-m','http.server','45688','--bind','127.0.0.1'],cwd='site/productive-ui/apps/court-score')
try:
 time.sleep(.5)
 d={'time':datetime.datetime.now(datetime.timezone.utc).isoformat()}
 assert p.poll() is None
 for key in ['', 'match.json','score.js','score.css','sw.js','deuce.json','handoff.json']:
  with urllib.request.urlopen('http://127.0.0.1:45688/'+key,timeout=2) as r:
   raw=r.read()
   d[key or '/']=[r.status,len(raw)]
   if not key:assert b'Try 10' in raw
 print(d)
 Path('evidence/local-check.json').write_text(json.dumps(d,indent=2))
finally:
 p.terminate()
 p.wait()
