from pathlib import Path
from datetime import datetime,timezone
import urllib.request, urllib.error, json,sys
paths=['arena/','arena/runs/seventh-h32.json','arena/candidates/seventh-h32/index.html','arena/images/transfer-seventh/h32-1440x900-initial.webp']
def status(rel):
    url='https://susuky.github.io/productive-ui/'+rel
    local=Path('docs')/rel
    if rel.endswith('/'): local=local/'index.html'
    d=dict(url=url,local=str(local),local_exists=local.is_file(),at=datetime.now(timezone.utc).isoformat())
    try:
        with urllib.request.urlopen(urllib.request.Request(url,method='HEAD'),timeout=8) as res:
            d.update(remote_http=res.status,last_modified=res.headers.get('Last-Modified'))
    except urllib.error.HTTPError as e: d.update(remote_http=e.code)
    except OSError as e: d.update(error=str(e))
    return d
data=[status(p) for p in paths]
file=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('public-replay.json')
file.write_text(json.dumps(data,indent=2)+'\n')
print(json.dumps(data))