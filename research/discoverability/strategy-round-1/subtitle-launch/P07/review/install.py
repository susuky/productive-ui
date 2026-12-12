from subprocess import Popen
import urllib.request, time, datetime, json
cmd='python3 -m http.server 49384 --bind 127.0.0.1 --directory ../..'
base='http://127.0.0.1:49384/apps/subtitle-studio/'
with Popen(cmd.split(),cwd='site/productive-ui/apps/subtitle-studio') as host:
 try:
  time.sleep(.5)
  assert host.poll() is None
  data={'cmd':cmd,'environment':'snapshot product folder','observed':datetime.datetime.now(datetime.timezone.utc).isoformat(),'base':base}
  for name in ['','sw.js','app.js','model.js','../../assets/fonts/manrope-latin.woff2','sundown.webm','sundown.vtt','synced.srt','early.srt']:
   with urllib.request.urlopen(urllib.parse.urljoin(base,name)) as r:data[name]={'status':r.status,'bytes':len(r.read())}
  json.dump(data,open('review/install.json','w'),indent=2)
 finally:host.terminate()
