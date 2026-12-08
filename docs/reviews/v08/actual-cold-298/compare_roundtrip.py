from pathlib import Path
import json,sys
from native_business import atlas,kanso,OUT
from compare_native import diff,attachment_file
chain=json.loads((OUT/'final-complete-native-chain.json').read_text())
before=chain['restoredInputs'];after=chain['postRestoreExports']
_,ah,ar,ae=atlas(before['atlas']);_,bh,br,be=atlas(after['atlas'])
ak,af=kanso(before['kanso']);bk,bf=kanso(after['kanso'])
record_map=lambda rs:{r['id']:{'kind':r['kind'],'data':r['data']} for r in rs}
draft_map=lambda h:{d['value']['sourceId']:{k:d['value'].get(k) for k in ['entries','fields','units']} for d in h.get('planDrafts',[])}
ans={'method':'Direct full business values and raw original bytes; strings retain all spaces and newlines. No new checksums. Atlas owner/account rebinding is excluded by comparing kind/data and full draft entries/fields/units.','inputs':chain,'atlas':{'recordCountBefore':len(ar),'recordCountAfter':len(br),'recordDifferences':diff(record_map(ar),record_map(br)),'draftDifferences':diff(draft_map(ah),draft_map(bh)),'media':[]},'kanso':{}}
for key,e in ae.items():
 if e['meta']['type']=='media':
  f=be.get(key);ans['atlas']['media'].append({'id':key,'name':e['meta'].get('name'),'beforeBytes':len(e['bytes']),'afterBytes':len(f['bytes']) if f else None,'bytesEqual':bool(f and f['bytes']==e['bytes'])})
for table in ['notes','notebooks','links','aliases','versions','attachments']:
 key=lambda r:r.get('id') or str((r.get('note_id'),r.get('title')))
 aa={key(r):r for r in ak.get(table,[])};bb={key(r):r for r in bk.get(table,[])}
 ans['kanso'][table]={'beforeCount':len(aa),'afterCount':len(bb),'differences':diff(aa,bb)}
ans['kanso']['attachmentBytes']=[]
for a in ak['attachments']:
 b=next((q for q in bk['attachments'] if q['id']==a['id']),None)
 ab,ap=attachment_file(a,af);out={'id':a['id'],'note':a['note_id'],'name':a['name'],'beforeBytes':len(ab),'afterBytes':None,'bytesEqual':False}
 if b:
  bb,bp=attachment_file(b,bf);out.update(afterBytes=len(bb),bytesEqual=ab==bb)
 ans['kanso']['attachmentBytes'].append(out)
ans['kanso']['captureDraftDifferences']=diff(ak.get('captureDrafts',[]),bk.get('captureDrafts',[]))
ans['kanso']['captureFileBytes']=[]
for d in ak.get('captureDrafts',[]):
 for f in d.get('files',[]):
  ab=af[f['path']];bb=bf.get(f['path']);ans['kanso']['captureFileBytes'].append({'name':f['name'],'beforeBytes':len(ab),'afterBytes':len(bb) if bb is not None else None,'bytesEqual':bb==ab})
manifest=json.loads((OUT/'new-work-manifest.json').read_text())
session=next(r for r in br if r['id']=='7c9c27ba-21cd-4e3b-b4b9-a73751069cf7')
newnote=next(n for n in bk['notes'] if n['id']=='6fd4a3e5-3e4d-4f46-af62-0e57624bc952')
ans['newWorkFullValues']={'atlasSession':session,'kansoNote':newnote,'atlasNoteExactlyEqualsWrittenText':session['data'].get('note')==manifest['atlasNote'],'kansoParagraphsWritten':manifest['kansoParagraphs']}
(OUT/'final-native-roundtrip-full-business.json').write_text(json.dumps(ans,ensure_ascii=False,indent=2))
summary={'atlasRecords':[len(ar),len(br)],'atlasRecordDifferences':len(ans['atlas']['recordDifferences']),'atlasDraftDifferences':len(ans['atlas']['draftDifferences']),'atlasAllMediaBytesEqual':all(x['bytesEqual'] for x in ans['atlas']['media']),'kanso':{t:{'count':ans['kanso'][t]['afterCount'],'differences':len(ans['kanso'][t]['differences'])} for t in ['notes','notebooks','links','aliases','versions','attachments']},'kansoAllAttachmentBytesEqual':all(x['bytesEqual'] for x in ans['kanso']['attachmentBytes']),'kansoCaptureDraftDifferences':len(ans['kanso']['captureDraftDifferences']),'kansoCaptureFileBytes':ans['kanso']['captureFileBytes'],'atlasNewNoteExactlyEqual':ans['newWorkFullValues']['atlasNoteExactlyEqualsWrittenText']}
(OUT/'final-native-roundtrip-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print(json.dumps(summary,ensure_ascii=False))
