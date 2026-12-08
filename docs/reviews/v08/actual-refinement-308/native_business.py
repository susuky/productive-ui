from pathlib import Path
import json,struct,zipfile,sys,collections
ROOT=Path('/home/nvidia/ping/productive-ui')
ART=ROOT/'.artifacts/actual-refinement-308'
OUT=ROOT/'evidence/v08/actual-refinement-308'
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
def kanso(p):
    z=zipfile.ZipFile(p);names=z.namelist()
    name=next(n for n in names if n.endswith('workspace.json'))
    return json.loads(z.read(name)),{n:z.read(n) for n in names if not n.endswith('/')}
def decode(ap,kp,label):
    target=ART/('business-'+label);target.mkdir(parents=True,exist_ok=True)
    m,h,rs,entries=atlas(ap);k,files=kanso(kp)
    (target/'atlas-header.json').write_text(json.dumps(h,ensure_ascii=False,indent=2))
    (target/'atlas-records.json').write_text(json.dumps(rs,ensure_ascii=False,indent=2))
    (target/'kanso-workspace.json').write_text(json.dumps(k,ensure_ascii=False,indent=2))
    (target/'atlas-media').mkdir(exist_ok=True)
    for key,e in entries.items():
        if e['meta']['type']=='media':
            (target/'atlas-media'/key).write_bytes(e['bytes'])
    summary={'label':label,'atlasPath':str(ap),'kansoPath':str(kp),
      'atlas':{'records':len(rs),'counts':dict(collections.Counter(r['kind'] for r in rs)),
       'planDrafts':h.get('planDrafts',[]),
       'media':[{'id':i,'name':e['meta'].get('name'),'bytes':len(e['bytes'])} for i,e in entries.items() if e['meta']['type']=='media']},
      'kanso':{'notes':len(k['notes']),'notebooks':len(k['notebooks']),'links':len(k['links']),'aliases':len(k['aliases']),'versions':len(k['versions']),
       'attachments':[{'id':a['id'],'note':a['note_id'],'name':a['name'],'bytes':a['size'],'path':a['path']} for a in k['attachments']],
       'captureDrafts':k.get('captureDrafts',[]),'archiveEntries':names if False else list(files)}}
    (OUT/('native-business-'+label+'.json')).write_text(json.dumps(summary,ensure_ascii=False,indent=2))
    print(json.dumps({'label':label,'atlasRecords':len(rs),'atlasDrafts':[d.get('value',{}).get('fields',{}).get('name') for d in h.get('planDrafts',[])],'atlasMedia':len(entries)-1,
      'kansoNotes':len(k['notes']),'kansoVersions':len(k['versions']),'kansoAttachments':len(k['attachments']),'kansoDrafts':len(k.get('captureDrafts',[]))},ensure_ascii=False))
if __name__=='__main__':decode(sys.argv[1],sys.argv[2],sys.argv[3])
