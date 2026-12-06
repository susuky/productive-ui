import struct

def native_rows(p):
    return p.evaluate("""async () => {
      const info = (await indexedDB.databases()).find(d => d.name.startsWith('atlas-v1-'));
      return await new Promise((resolve,reject) => {
        const req=indexedDB.open(info.name);
        req.onerror=()=>reject(req.error);
        req.onsuccess=()=>{ const db=req.result; const tx=db.transaction(['records'],'readonly'); const all=tx.objectStore('records').getAll(); all.onerror=()=>reject(all.error); all.onsuccess=()=>{const result=all.result.map(({key,...row})=>row); db.close(); resolve(result);}; };
      });
    }""")

def export_native(p,stem):
    root=p.url.split('/#')[0].rstrip('/')
    p.goto(root+'/#/settings/data')
    p.wait_for_timeout(400)
    with p.expect_response(lambda response: response.request.method=='POST' and response.url.endswith('/v1/backups')) as response_info:
        p.get_by_role('button',name='建立備份',exact=True).click()
    requested=response_info.value.json()
    p.wait_for_function("() => !document.querySelector('.backup-bundles > .button-row button').disabled")
    download_button=p.locator('.backup-bundles-list article').first.get_by_role('button',name='下載',exact=True)
    download_button.wait_for(state='visible',timeout=30000)
    with p.expect_download() as item:
        download_button.click()
    target=evidence/(stem+'.atlas')
    item.value.save_as(str(target))
    snap(stem+'-screen',p=p)
    data=target.read_bytes()
    magic=b'TRAINING-ATLAS-BACKUP\n'
    if not data.startswith(magic): raise ValueError('Unexpected native backup framing')
    length=struct.unpack_from('<I',data,len(magic))[0]
    manifest=json.loads(data[len(magic)+4:len(magic)+4+length])
    offset=len(magic)+4+length
    payloads=[]
    while offset<len(data):
        size=struct.unpack_from('<I',data,offset+32)[0]
        offset+=36
        payloads.append(data[offset:offset+size])
        offset+=size
    entries=[json.loads(line) for raw in payloads for line in raw.decode('utf8').splitlines() if line.strip()]
    rows=[entry.get('value',entry) for entry in entries if entry.get('type','record')=='record']
    record(stem+'-manifest',manifest)
    record(stem+'-request',requested)
    assert manifest['id']==requested['id'], 'Downloaded backup is not the requested native backup'
    record(stem+'-complete-entries',entries)
    record(stem+'-complete-records',rows)
    return rows
