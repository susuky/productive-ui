import json,zipfile,pathlib,sys,difflib
root=pathlib.Path(sys.argv[1]);ev=root/'evidence/v08/kanso-cold-371'
raw=json.loads((ev/'native-roundtrip-values-and-bytes.json').read_text());out=[]
for r in raw:
 za=zipfile.ZipFile(r['before']);zb=zipfile.ZipFile(r['after']);a=json.loads(za.read('workspace.json'));b=json.loads(zb.read('workspace.json'))
 bb={x['id']:x for x in b['attachments']};media=[];mapping={}
 for x in a['attachments']:
  y=bb[x['id']];pa='attachments/'+x['path'];pb='attachments/'+y['path'];mapping[x['path']]=y['path']
  media.append({'id':x['id'],'name':x['name'],'beforePath':pa,'afterPath':pb,'bytes':len(za.read(pa)),'equalBytes':za.read(pa)==zb.read(pb),'metadataExceptStoragePathEqual':{k:v for k,v in x.items() if k!='path'}=={k:v for k,v in y.items() if k!='path'}})
 md=[]
 for n in za.namelist():
  if not n.startswith('notes/') or not n.endswith('.md'):continue
  old=za.read(n).decode();new=zb.read(n).decode();mapped=old
  for x,y in mapping.items():mapped=mapped.replace(x,y)
  md.append({'path':n,'rawEqual':old==new,'equalAfterRecordedStoragePathMapping':mapped==new,'remainingDifferences':list(difflib.unified_diff(mapped.splitlines(),new.splitlines())) if mapped!=new else []})
 exactCategories={}
 for prefix in ['documents/','versions/','capture-drafts/']:
  names=[n for n in za.namelist() if n.startswith(prefix) and not n.endswith('/')]
  exactCategories[prefix]={'count':len(names),'allBytesEqual':all(n in zb.namelist() and za.read(n)==zb.read(n) for n in names)}
 item={'before':r['before'],'after':r['after'],'media':media,'markdown':md,'exactCategories':exactCategories,'originalAliasesPreserved':all(x in b['aliases'] for x in a['aliases']),'aliasCounts':[len(a['aliases']),len(b['aliases'])],'sourceOriginsBefore':a['sourceOrigins'],'sourceOriginsAfter':b['sourceOrigins']}
 out.append(item)
(ev/'native-media-and-path-mapping.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
print(json.dumps([{'before':pathlib.Path(x['before']).name,'after':pathlib.Path(x['after']).name,'mediaCount':len(x['media']),'mediaExact':all(m['equalBytes'] and m['metadataExceptStoragePathEqual'] for m in x['media']),'markdownMappedExact':all(m['equalAfterRecordedStoragePathMapping'] for m in x['markdown']),'exactCategories':x['exactCategories'],'originalAliasesPreserved':x['originalAliasesPreserved'],'aliasCounts':x['aliasCounts'],'remainingMarkdownDifferences':[m for m in x['markdown'] if m['remainingDifferences']]} for x in out],ensure_ascii=False))
