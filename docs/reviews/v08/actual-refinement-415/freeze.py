from pathlib import Path
import json, zipfile, datetime
D=Path(__file__).parent
root=D.parents[3]
E=root/'evidence/v08/actual-refinement-415'
source=D/'candidate/source'
with zipfile.ZipFile(E/'input-native-410.zip') as before_zip, zipfile.ZipFile(E/'final-native-workspace.zip') as after_zip:
    before=json.loads(before_zip.read('workspace.json'))
    after=json.loads(after_zip.read('workspace.json'))
    by_id={row['id']:row for row in after['attachments']}
    attachments=[]
    paths={}
    for row in before['attachments']:
        new=by_id[row['id']]
        paths[row['path']]=new['path']
        attachments.append({
            'id':row['id'],'name':row.get('name'),
            'beforePath':row['path'],'afterPath':new['path'],
            'metadataEqualExceptStoragePath':{k:v for k,v in row.items() if k!='path'}=={k:v for k,v in new.items() if k!='path'},
            'bytesEqual':before_zip.read('attachments/'+row['path'])==after_zip.read('attachments/'+new['path'])
        })
    markdown=[]
    for name in before_zip.namelist():
        if name.startswith('notes/') and name.endswith('.md'):
            old=before_zip.read(name).decode()
            for a,b in paths.items(): old=old.replace('attachments/'+a,'attachments/'+b)
            markdown.append({'path':name,'equalAfterStoragePathRelocation':old==after_zip.read(name).decode()})
    versions=[name for name in before_zip.namelist() if name.startswith('versions/')]
    new_note=next(n for n in after['notes'] if n['id']=='fbe54976-ba1e-44c9-bc4a-f4cae56ce10d')
    paragraphs=(D/'continued-work.txt').read_text().strip().split('\n\n')[1:]
    report={
        'explanation':'Native import relocates attachment storage filenames. Stable attachment IDs, names, metadata and original bytes are compared directly. Markdown links use the corresponding relocated filename.',
        'attachments':attachments,
        'markdown':markdown,
        'versionPayloads':{'count':len(versions),'allBytesEqual':all(before_zip.read(name)==after_zip.read(name) for name in versions)},
        'draftEqual':before['captureDrafts']==after['captureDrafts'],
        'newWork':{'id':new_note['id'],'title':new_note['title'],'paragraphs':len(paragraphs),'characters':sum(map(len,paragraphs)),'allParagraphsInNativeRecord':all(p in json.dumps(new_note,ensure_ascii=False) for p in paragraphs)}
    }
    (E/'native-preservation-resolved.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps({'attachmentBytesEqual':all(a['bytesEqual'] for a in attachments),'attachmentMetadataEqual':all(a['metadataEqualExceptStoragePath'] for a in attachments),'markdownRelocationsEqual':all(a['equalAfterStoragePathRelocation'] for a in markdown),'versionPayloads':report['versionPayloads'],'draftEqual':report['draftEqual'],'newWork':report['newWork']},ensure_ascii=False))
for directory,output in [(source,E/'candidate-source.zip'),(D/'candidate/dist',E/'candidate-build.zip')]:
    with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as archive:
        for path in sorted(directory.rglob('*')):
            relative=path.relative_to(directory)
            if any(part in {'node_modules','.vite-cache','.git'} for part in relative.parts) or path.is_symlink() or not path.is_file(): continue
            archive.write(path,relative.as_posix())
    print(output.name,output.stat().st_size)
manifest={'frozenAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':'evidence/v08/actual-refinement-415/candidate-source.zip','build':'evidence/v08/actual-refinement-415/candidate-build.zip','native':'evidence/v08/actual-refinement-415/final-native-workspace.zip','newWorkId':'fbe54976-ba1e-44c9-bc4a-f4cae56ce10d','viewportScreens':['48-production-matched-desktop','49-production-matched-390','50-production-matched-320'],'cacheDir':'.vite-cache'}
(D/'FREEZE.json').write_text(json.dumps(manifest,indent=2))
