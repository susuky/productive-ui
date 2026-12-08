from pathlib import Path
import json,struct
def read_atlas(path):
    raw=Path(path).read_bytes()
    prefix=b'TRAINING-ATLAS-BACKUP\n'
    if not raw.startswith(prefix):
        raise ValueError('Expected a native Training Atlas bundle')
    size=struct.unpack_from('<I',raw,len(prefix))[0]
    offset=len(prefix)+4
    manifest=json.loads(raw[offset:offset+size])
    offset+=size
    frames={}
    while offset<len(raw):
        key=raw[offset:offset+32].hex()
        size=struct.unpack_from('<I',raw,offset+32)[0]
        offset+=36
        frames[key]=raw[offset:offset+size]
        offset+=size
    entries={entry['id']:b''.join(frames[part['sha256']] for part in entry['chunks']) for entry in manifest['entries']}
    lines=[json.loads(line) for line in entries['records'].splitlines() if line.strip()]
    return {'manifest':manifest,'lines':lines,'media':{entry['id']:entries[entry['id']] for entry in manifest['entries'] if entry['type']=='media'}}
if __name__=='__main__':
    import sys
    result=read_atlas(sys.argv[1])
    print(json.dumps({'records':result['manifest']['recordCount'],'media':len(result['media']),'lineKeys':[list(x) for x in result['lines'][:2]]},ensure_ascii=False))
