from pathlib import Path
import json, struct, sys
def read_native(path):
    b=Path(path).read_bytes()
    start=len(b'TRAINING-ATLAS-BACKUP\n')
    length=struct.unpack_from('<I',b,start)[0]
    manifest=json.loads(b[start+4:start+4+length])
    p=start+4+length; frames={}
    while p<len(b):
        key=b[p:p+32].hex(); n=struct.unpack_from('<I',b,p+32)[0];p+=36
        frames[key]=b[p:p+n];p+=n
    entries={e['id']:b''.join(frames[c['sha256']] for c in e['chunks']) for e in manifest['entries']}
    records=[json.loads(line) for line in entries['records'].splitlines() if line.strip()]
    return manifest,records,entries
if __name__=='__main__':
    m,r,e=read_native(sys.argv[1])
    print('manifest', {k:m[k] for k in ['recordCount','createdAt','totalBytes','ownerId']})
    print('records type',type(r).__name__)
    print(json.dumps(r,ensure_ascii=False)[:12000])
    if len(sys.argv)>2:
        out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
        (out/'records.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
        for ent in m['entries']:
            if ent['type']=='media':(out/ent['name']).write_bytes(e[ent['id']])
