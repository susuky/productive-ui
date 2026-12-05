from pathlib import Path
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
import urllib.request, re, json
root=Path('/home/nvidia/ping/productive-ui/evidence/v08/release-integration-23')
cases=[('atlas','https://app.training-atlas.workers.dev/','/tmp/atlas-v08/dist-iteration23-merged-release'),('kanso','https://kanso.learning-shelf.workers.dev/','/tmp/kanso-v08/dist-iteration22-merged-release')]
def observe(item):
    name,url,build=item
    local=Path(build,'index.html').read_text()
    expected=re.findall(r'(?:src|href)=["\']([^"\']+\.(?:js|css)(?:\?[^"\']*)?)["\']',local)
    row={'product':name,'url':url,'observedAt':datetime.now(timezone.utc).isoformat(),'expectedAssets':expected}
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=30) as response:
            html=response.read().decode();row.update({'status':response.status,'finalUrl':response.url,'entryAssetsPresent':all(path in html for path in expected)})
        (root/(name+'-public-served.html')).write_text(html)
    except Exception as exc: row.update({'error':str(exc)})
    return row
with ThreadPoolExecutor(max_workers=2) as pool: rows=list(pool.map(observe,cases))
(root/'public-daily-deployment.json').write_text(json.dumps(rows,indent=2)+'\n')
print(json.dumps(rows),flush=True)
