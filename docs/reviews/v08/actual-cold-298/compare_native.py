from pathlib import Path
import json,sys,re
from native_business import atlas,kanso,ROOT,OUT,ART
ORIGA=ROOT/'evidence/v08/actual-refinement-294/inputs/atlas-fresh-submitted-next-edit.atlas'
ORIGK=ROOT/'evidence/v08/actual-refinement-294/inputs/kanso-fresh-next-edit.zip'
def diff(a,b,path=''):
    if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
    if isinstance(a,dict):
        ans=[]
        for key in a.keys()|b.keys():
            if key not in a:ans.append({'path':path+'/'+key,'added':b[key]})
            elif key not in b:ans.append({'path':path+'/'+key,'missing':a[key]})
            else:ans+=diff(a[key],b[key],path+'/'+key)
        return ans
    if isinstance(a,list):
        ans=[]
        for i in range(max(len(a),len(b))):
            if i>=len(a):ans.append({'path':path+'/'+str(i),'added':b[i]})
            elif i>=len(b):ans.append({'path':path+'/'+str(i),'missing':a[i]})
            else:ans+=diff(a[i],b[i],path+'/'+str(i))
        return ans
    return [] if a==b else [{'path':path,'before':a,'after':b}]
def attachment_file(a,files):
    options=['attachments/'+a['path'],'attachments/'+a['id']+Path(a['path']).suffix,a['path']]
    for p in options:
        if p in files:return files[p],p
    candidates=[(p,v) for p,v in files.items() if p.startswith('attachments/') and Path(p).name==Path(a['path']).name]
    if len(candidates)==1:return candidates[0][1],candidates[0][0]
    raise ValueError('Attachment bytes unavailable: '+repr(a))
def mapped(k):
    return {a['id']:'ATTACHMENT['+a['note_id']+'|'+a['name']+']' for a in k['attachments']}
def norm(x,m,key=''):
    if isinstance(x,dict):return {k:norm(v,m,k) for k,v in x.items()}
    if isinstance(x,list):return [norm(v,m,key) for v in x]
    if isinstance(x,str):
        result=x
        for old,new in m.items():
            if old in result:result=result.replace(old,new)
        if key.lower() in ['url','href','src','previewurl','fileurl'] and '/api/attachments/' in result:
            result=re.sub(r'^https?://[^/]+(?=/api/attachments/)','',result)
        return result
    return x
def compare(ap,kp,label):
    om,oh,ors,oes=atlas(ORIGA);fm,fh,frs,fes=atlas(ap)
    ok,of=kanso(ORIGK);fk,ff=kanso(kp)
    result={'label':label,'paths':{'atlas':str(ap),'kanso':str(kp)},
      'method':'Full parsed business values and raw byte equality. No string trimming. Existing attachment IDs are explicitly mapped by original owner note and filename for reference comparisons; raw differences are also retained. No new digest or checksum is computed.'}
    amap={r['id']:r for r in frs};missing=[];changed=[]
    for o in ors:
        f=amap.get(o['id'])
        if f is None:missing.append(o)
        elif o['data']!=f['data']:
            changed.append({'id':o['id'],'kind':o['kind'],'differences':diff(o['data'],f['data'])})
    result['atlas']={'originalCount':len(ors),'finalCount':len(frs),'missingRecords':missing,
      'originalRecordBusinessChanges':changed,'newRecords':[r for r in frs if r['id'] not in {o['id'] for o in ors}],
      'draftsOriginal':oh.get('planDrafts',[]),'draftsFinal':fh.get('planDrafts',[]),'originalMedia':[]}
    for i,e in oes.items():
        if e['meta']['type']!='media':continue
        f=fes.get(i)
        result['atlas']['originalMedia'].append({'id':i,'name':e['meta'].get('name'),'originalBytes':len(e['bytes']),
          'finalBytes':len(f['bytes']) if f else None,'bytesEqual':bool(f and e['bytes']==f['bytes'])})
    od=oh.get('planDrafts',[]);fd=fh.get('planDrafts',[])
    dres=[]
    for o in od:
        ov=o['value'];match=next((d for d in fd if d['value'].get('sourceId')==ov.get('sourceId')),None)
        if not match:dres.append({'sourceId':ov.get('sourceId'),'missing':o});continue
        fv=match['value']
        differences=[]
        for key in ['entries','fields','units']:
            differences+=diff(ov.get(key),fv.get(key),'/'+key)
        dres.append({'sourceId':ov.get('sourceId'),'completeOriginalDraftBusinessEqual':not differences,'differences':differences})
    result['atlas']['draftComparison']=dres
    result['kanso']={}
    omap,fmap=mapped(ok),mapped(fk)
    for table in ['notebooks','notes','links','aliases','versions']:
        olds=ok.get(table,[]);finals=fk.get(table,[]);rowkey=lambda r:r.get('id') or (r.get('note_id'),r.get('title'));lookup={rowkey(r):r for r in finals}
        changes=[];miss=[]
        for o in olds:
            f=lookup.get(rowkey(o))
            if f is None:miss.append(o);continue
            raw=diff(o,f)
            nd=diff(norm(o,omap),norm(f,fmap))
            changes.append({'id':o.get('id'),'rawDifferences':raw,'mappedDifferences':nd}) if raw else None
        result['kanso'][table]={'originalCount':len(olds),'finalCount':len(finals),'missing':miss,'changed':changes,
          'new':[r for r in finals if rowkey(r) not in {rowkey(o) for o in olds}]}
    media=[]
    for o in ok['attachments']:
        candidates=[a for a in fk['attachments'] if (a['note_id'],a['name'])==(o['note_id'],o['name'])]
        ob,op=attachment_file(o,of)
        vals=[]
        for f in candidates:
            fb,fp=attachment_file(f,ff)
            vals.append({'id':f['id'],'path':fp,'bytes':len(fb),'bytesEqual':ob==fb,
              'business':{k:f.get(k) for k in ['note_id','name','mime','size','created_at','extracted_text','extracted_at','extracted_locations']}})
        media.append({'originalId':o['id'],'note':o['note_id'],'name':o['name'],'originalPath':op,'originalBytes':len(ob),'finalMatches':vals})
    result['kanso']['originalAttachments']=media
    drafts=[]
    for o in ok.get('captureDrafts',[]):
        candidates=[f for f in fk.get('captureDrafts',[]) if f.get('data',{}).get('notebookId')==o.get('data',{}).get('notebookId')]
        rows=[]
        for f in candidates:
            files=[]
            for x in o.get('files',[]):
                y=next((q for q in f.get('files',[]) if q['name']==x['name']),None)
                files.append({'name':x['name'],'originalBytes':len(of[x['path']]),'finalBytes':len(ff[y['path']]) if y else None,
                  'bytesEqual':bool(y and of[x['path']]==ff[y['path']])})
            rows.append({'key':f.get('key'),'dataExactlyEqual':o.get('data')==f.get('data'),'dataDifferences':diff(o.get('data'),f.get('data')),'files':files})
        drafts.append({'originalKey':o.get('key'),'matches':rows})
    result['kanso']['captureDraftComparison']=drafts
    downloads=[]
    originals={}
    for e in oes.values():
        if e['meta']['type']=='media':originals.setdefault(e['meta'].get('name'),[]).append(e['bytes'])
    for a in ok['attachments']:originals.setdefault(a['name'],[]).append(attachment_file(a,of)[0])
    for receipt in (OUT/'downloads').glob('*.json'):
        d=json.loads(receipt.read_text());f=d.get('completed',{}).get('filePath')
        if f and Path(f).name in originals and Path(f).is_file():
            b=Path(f).read_bytes();downloads.append({'receipt':str(receipt),'path':f,'bytes':len(b),'originalBytesEqual':any(b==x for x in originals[Path(f).name])})
    result['originalActualDownloadReadback']=downloads
    dest=OUT/('exact-native-comparison-'+label+'.json');dest.write_text(json.dumps(result,ensure_ascii=False,indent=2))
    summary={'label':label,'atlas':{'original':len(ors),'final':len(frs),'missing':len(missing),
      'changes':[{'id':x['id'],'kind':x['kind'],'paths':[d['path'] for d in x['differences']]} for x in changed],
      'draftComparison':dres,'mediaAllExact':all(x['bytesEqual'] for x in result['atlas']['originalMedia'])},
      'kanso':{t:{'original':result['kanso'][t]['originalCount'],'final':result['kanso'][t]['finalCount'],'missing':len(result['kanso'][t]['missing']),
       'changed':[(x['id'],[d['path'] for d in x['mappedDifferences']]) for x in result['kanso'][t]['changed'] if x['mappedDifferences']]} for t in ['notes','notebooks','links','aliases','versions']},
      'kansoAttachmentBytesAllExact':all(any(y['bytesEqual'] for y in x['finalMatches']) for x in media),
      'kansoDrafts':drafts,'actualDownloads':len(downloads),'allDownloadedOriginalBytesExact':all(d['originalBytesEqual'] for d in downloads),'report':str(dest)}
    (OUT/('exact-native-comparison-'+label+'-summary.json')).write_text(json.dumps(summary,ensure_ascii=False,indent=2))
    print(json.dumps(summary,ensure_ascii=False))
if __name__=='__main__':compare(sys.argv[1],sys.argv[2],sys.argv[3])
