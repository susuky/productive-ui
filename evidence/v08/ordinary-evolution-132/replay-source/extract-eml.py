import sys,json
from email.parser import BytesParser
from email.policy import default
from pathlib import Path
source,prefix=map(Path,sys.argv[1:3])
message=BytesParser(policy=default).parsebytes(source.read_bytes())
rows=[]
for part in message.walk():
    if part.is_multipart(): continue
    payload=part.get_payload(decode=True)
    ext='.json' if part.get_content_type()=='application/json' else '.txt'
    target=Path(str(prefix)+'-part-'+str(len(rows)+1)+ext)
    with target.open('xb') as f: f.write(payload)
    rows.append({'path':str(target),'bytes':len(payload),'type':part.get_content_type(),'filename':part.get_filename(),'disposition':part.get_content_disposition(),'encoding':part.get('Content-Transfer-Encoding')})
print(json.dumps({'source':str(source),'bytes':source.stat().st_size,'parts':rows},ensure_ascii=False))
