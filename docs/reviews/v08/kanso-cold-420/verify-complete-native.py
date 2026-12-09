import zipfile,json
from pathlib import Path
base=Path('evidence/v08/kanso-cold-420')
a=zipfile.ZipFile('evidence/v08/actual-refinement-415/final-native-workspace.zip')
b=zipfile.ZipFile(base/'downloads/source-native-workspace.zip')
c=zipfile.ZipFile(base/'downloads/receiver-final-native-workspace.zip')
x=json.loads(a.read('workspace.json'));y=json.loads(b.read('workspace.json'));z=json.loads(c.read('workspace.json'))
ui=json.loads((base/'38-receiver-full-work-values.json').read_text())
checks={}
for collection in ['notes','versions']:
 target={i['id']:i for i in z[collection]}
 checks['all_original_'+collection+'_values_exact']=all(i==target.get(i['id']) for i in x[collection])
 checks['original_'+collection+'_count']=len(x[collection])
checks['all_155_source_versions_exact']=all(i==next(j for j in z['versions'] if j['id']==i['id']) for i in y['versions'])
checks['all_77_original_aliases_exact']=all(i in z['aliases'] for i in x['aliases'])
checks['all_80_source_aliases_exact']=y['aliases']==z['aliases']
for k in ['workspaces','notebooks','links','notionImports','settings','agent','courses','personalTasks','graphDismissals','htmlAssets']:
 checks[k+'_exact']=x[k]==z[k]
media=[];cz={i['id']:i for i in z['attachments']}
for i in x['attachments']:
 j=cz[i['id']];av=a.read('attachments/'+i['path']);cv=c.read('attachments/'+j['path'])
 media.append({'id':i['id'],'name':i['name'],'originalPath':i['path'],'receivedPath':j['path'],'originalBytes':len(av),'receivedBytes':len(cv),'equalBytes':av==cv,'metadataExactExceptStoragePath':{k:v for k,v in i.items() if k!='path'}=={k:v for k,v in j.items() if k!='path'}})
checks['all_25_original_media_bytes_and_metadata_exact']=len(media)==25 and all(v['equalBytes'] and v['metadataExactExceptStoragePath'] for v in media)
nativebins=[n for n in a.namelist() if n.startswith(('documents/','versions/')) and not n.endswith('/')]
checks['all_193_original_native_document_version_bytes_exact']=len(nativebins)==193 and all(a.read(n)==c.read(n) for n in nativebins)
xd=x['captureDrafts'][0];zd=z['captureDrafts'][0]
checks['original_draft_attachment_metadata_exact']=xd['files']==zd['files']
draftbytes=[{'name':i['name'],'equalBytes':a.read(i['path'])==c.read(j['path']),'bytes':len(a.read(i['path']))} for i,j in zip(xd['files'],zd['files'])]
checks['original_draft_attachment_bytes_exact']=all(d['equalBytes'] for d in draftbytes)
checks['draft_expected_continuation_exact']=zd['data']['text']==ui['draftAfter']
checks['draft_original_text_retained']=zd['data']['text'].startswith(xd['data']['text'])
checks['draft_other_native_values_exact']={k:v for k,v in xd['data'].items() if k!='text'}=={k:v for k,v in zd['data'].items() if k!='text'}
newid='d9914790-fae9-4aa7-a584-8edeb36f6fa1'
sn=next(n for n in y['notes'] if n['id']==newid);rn=next(n for n in z['notes'] if n['id']==newid)
checks['all_source_work_blocks_retained_exact']=sn['content']['blocks']==rn['content']['blocks'][:len(sn['content']['blocks'])]
def inline(v):
 if isinstance(v,str):return v
 if isinstance(v,list):return ''.join(inline(i) for i in v)
 if isinstance(v,dict):return v.get('text','')+inline(v.get('content',[]))
 return ''
nativeText='\n\n'.join(inline(i.get('content',[])) for i in rn['content']['blocks'])
checks['continued_native_full_text_matches_ui']=nativeText==ui['after']
checks['continued_title_exact']=rn['title']==ui['receivedTitle']
r={'checks':checks,'allMedia':media,'draftFiles':draftbytes,'nativeText':nativeText,'finalCounts':{k:len(z[k]) for k in ['notes','versions','attachments','captureDrafts','notebooks','links','aliases']},'expectedDifferences':'Runtime source origin, export time, regenerated attachment storage paths, original draft edit timestamp and explicitly continued text; one new work note, three new aliases and three versions; original values/bytes checked directly.'}
(base/'44-complete-native-preservation.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checks':checks,'finalCounts':r['finalCounts']},ensure_ascii=False))
