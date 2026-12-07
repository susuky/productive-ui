from pathlib import Path
import json, zipfile, base64

ROOT = Path('/home/nvidia/ping/productive-ui')
EVID = ROOT/'evidence/v08/release-checks/integration-168'
OUT = EVID/'native-comparisons'
OUT.mkdir(exist_ok=True)

def write(name, value):
    (OUT/name).write_text(json.dumps(value, ensure_ascii=False, indent=2))

def differences(a, b, path='$'):
    if type(a) is not type(b):
        return [{'path':path, 'before':a, 'after':b}]
    if isinstance(a, dict):
        result=[]
        for key in sorted(a.keys() | b.keys()):
            child=path+'.'+key
            if key not in a: result.append({'path':child,'after':b[key],'added':True})
            elif key not in b: result.append({'path':child,'before':a[key],'removed':True})
            else: result.extend(differences(a[key],b[key],child))
        return result
    if isinstance(a,list):
        result=[]
        for index in range(max(len(a),len(b))):
            child=path+'['+str(index)+']'
            if index>=len(a): result.append({'path':child,'after':b[index],'added':True})
            elif index>=len(b): result.append({'path':child,'before':a[index],'removed':True})
            else: result.extend(differences(a[index],b[index],child))
        return result
    return [] if a==b else [{'path':path,'before':a,'after':b}]

def archive(name):
    path=EVID/name
    with zipfile.ZipFile(path) as z:
        entries={n:z.read(n) for n in z.namelist()}
        metadata=[]
        for info in z.infolist():
            metadata.append({
                'filename':info.filename,'orig_filename':info.orig_filename,
                'date_time':info.date_time,'compress_type':info.compress_type,
                'comment_base64':base64.b64encode(info.comment).decode(),
                'extra_base64':base64.b64encode(info.extra).decode(),
                'create_system':info.create_system,'create_version':info.create_version,
                'extract_version':info.extract_version,'reserved':info.reserved,
                'flag_bits':info.flag_bits,'volume':info.volume,'internal_attr':info.internal_attr,
                'external_attr':info.external_attr,'header_offset':info.header_offset,
                'native_crc_field':info.CRC,'compress_size':info.compress_size,'file_size':info.file_size,
            })
        comment=base64.b64encode(z.comment).decode()
    manifest=json.loads(entries['workspace.json'])
    label=path.stem
    write(label+'-workspace-unfiltered.json',manifest)
    write(label+'-archive-metadata.json',{'archive':name,'bytes':path.stat().st_size,'archive_comment_base64':comment,'entries':metadata})
    return manifest,entries,metadata

pairs=[('original-to-actual', '/home/nvidia/ping/productive-ui/evidence/v08/kanso-evolution-165/original-native/cold-offline-native.zip', 'native-source/final-source-before-draft.zip'), ('actual-with-draft-attachment', 'native-source/final-source-before-draft.zip', 'native-source/final-online-draft.zip'), ('actual-draft-to-fresh', 'native-source/final-online-draft.zip', 'native-fresh/fresh-native-reexport.zip')]
summary=[]
for label,before,after in pairs:
    if not (EVID/before).exists() or not (EVID/after).exists(): continue
    a,ae,am=archive(before);b,be,bm=archive(after)
    raw=differences(a,b)
    binaries=[]
    for key in sorted(set(ae)|set(be)):
        if key.startswith(('documents/','versions/')) and key.endswith('.bin'):
            binaries.append({'path':key,'before_bytes':len(ae[key]) if key in ae else None,'after_bytes':len(be[key]) if key in be else None,'equal':ae.get(key)==be.get(key)})
    media=[]
    for file in a.get('attachments',[]):
        dest=next((x for x in b.get('attachments',[]) if x['id']==file['id']),None)
        if not dest:
            media.append({'source_metadata':file,'destination_metadata':None,'equal':False});continue
        left=ae['attachments/'+file['path']];right=be['attachments/'+dest['path']]
        fixture='room-layout.png' if file.get('mime')=='image/png' else 'noticeboard.jpg'
        fixture_path=ROOT/'evidence/v08/kanso-evolution-165/original-native'/fixture
        media.append({'source_metadata':file,'destination_metadata':dest,'source_bytes':len(left),'destination_bytes':len(right),'equal':left==right,'fixture':fixture,'equal_to_original_fixture':fixture_path.exists() and left==fixture_path.read_bytes() and right==fixture_path.read_bytes()})
    text_changes=[]
    for key in sorted(set(ae)|set(be)):
        if key=='workspace.json' or key.endswith('.bin') or key.startswith('attachments/'): continue
        if ae.get(key)==be.get(key): continue
        try:
            text_changes.append({'path':key,'before':ae[key].decode() if key in ae else None,'after':be[key].decode() if key in be else None})
        except UnicodeDecodeError:
            text_changes.append({'path':key,'before_bytes':len(ae[key]) if key in ae else None,'after_bytes':len(be[key]) if key in be else None,'equal':False})
    result={
        'label':label,'before_archive':before,'after_archive':after,
        'before_counts':{'notes':len(a.get('notes',[])),'notebooks':len(a.get('notebooks',[])),'versions':len(a.get('versions',[])),'attachments':len(a.get('attachments',[])),'captureDrafts':len(a.get('captureDrafts',[]))},
        'after_counts':{'notes':len(b.get('notes',[])),'notebooks':len(b.get('notebooks',[])),'versions':len(b.get('versions',[])),'attachments':len(b.get('attachments',[])),'captureDrafts':len(b.get('captureDrafts',[]))},
        'workspace_raw_differences':raw,
        'exact_section_comparisons':{key:a.get(key)==b.get(key) for key in sorted(a.keys()|b.keys())},
        'document_version_bytes':binaries,'media_bytes':media,'other_native_entry_changes':text_changes,
        'native_metadata_raw_differences':differences(am,bm),
        'entry_order_before':list(ae),'entry_order_after':list(be),
    }
    write(label+'-complete-comparison.json',result)
    summary.append({'label':label,'before_counts':result['before_counts'],'after_counts':result['after_counts'],
        'workspace_difference_paths':[x['path'] for x in raw],
        'all_document_version_bytes_equal':all(x['equal'] for x in binaries),'binary_count':len(binaries),
        'all_media_bytes_equal':all(x['equal'] for x in media),'all_media_equal_original':all(x['equal_to_original_fixture'] for x in media),
        'captureDrafts_equal':a.get('captureDrafts')==b.get('captureDrafts')})
write('summary.json',summary)
print(json.dumps(summary,ensure_ascii=False,indent=2))
