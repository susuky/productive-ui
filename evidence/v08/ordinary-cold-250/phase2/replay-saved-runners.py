from pathlib import Path
import json, urllib.request
base=Path(__file__).resolve().parent
control='http://127.0.0.1:25109/'
def post(payload):
    request=urllib.request.Request(control,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(request,timeout=150) as response:return json.loads(response.read())
try:
    for number in [9,10,11,13,14,18]:
        candidates=list((base/'runners').glob(f'p2-{number:03d}-*.js'))
        assert len(candidates)==1, candidates
        source=candidates[0]
        result=post({'label':'replay-'+source.stem,'script':source.read_text()})
        print(json.dumps({'label':result.get('label'),'error':result.get('result',{}).get('error')},ensure_ascii=False),flush=True)
        if result.get('result',{}).get('error'):raise RuntimeError('Native replay stopped; retained new evidence records the failure.')
finally:
    print(json.dumps(post({'action':'close'})))
