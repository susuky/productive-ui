from pathlib import Path
import json,struct
def atlas(p):
    raw=Path(p).read_bytes(); marker=b'TRAINING-ATLAS-BACKUP\n'
    assert raw.startswith(marker)
    off=len(marker);n=struct.unpack('<I',raw[off:off+4])[0];off+=4
    manifest=json.loads(raw[off:off+n]);off+=n
    chunks={}
    while off<len(raw):
        # These are the archive's existing chunk addresses, read solely to decode its format.
        key=raw[off:off+32].hex();off+=32
        size=struct.unpack('<I',raw[off:off+4])[0];off+=4
        chunks[key]=raw[off:off+size];off+=size
    entries={}
    for e in manifest['entries']:
        payload=b''.join(chunks[c['sha256']] for c in e['chunks'])
        entries[e['id']]={'meta':e,'bytes':payload}
    records=[json.loads(s) for s in entries['records']['bytes'].decode().splitlines()]
    header=records[0]['value'];values=[s['value'] for s in records[1:] if s['type']=='record']
    return manifest,header,values,entries
