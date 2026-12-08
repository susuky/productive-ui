from pathlib import Path
import json,zipfile,struct,shutil,collections,datetime
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/actual-cold-252'
D=R/'docs/reviews/v08/actual-cold-252'
N=E/'native'
def atlas_header(p):
 b=p.read_bytes()
 o=len(b'TRAINING-ATLAS-BACKUP\n')
 l=int.from_bytes(b[o:o+4],'little')
 h=json.loads(b[o+4:o+4+l])
 return {'file':p.name,'bytes':p.stat().st_size,'recordCount':h['recordCount'],'media':[{'name':x.get('name'),'mime':x.get('mimeType'),'bytes':x['byteLength']} for x in h['entries'] if x['type']=='media']}
def kanso_meta(p):
 with zipfile.ZipFile(p) as z:
  w=json.loads(z.read('workspace.json'))
  return {'file':p.name,'bytes':p.stat().st_size,'notes':len(w.get('notes',[])),'attachments':len(w.get('attachments',[])),'captureDrafts':len(w.get('captureDrafts',[])),'media':[{'name':a['name'],'mime':a.get('mime'),'bytes':a['size']} for a in w.get('attachments',[])]}
ai=R/'evidence/v08/atlas-cold-205/native/clean-authored-full.atlas'
ki=R/'evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip'
a0=atlas_header(ai)
a1=atlas_header(N/'atlas-after-review.atlas')
a2=atlas_header(N/'atlas-restored-next-edit.atlas')
k0=kanso_meta(ki);k1=kanso_meta(N/'kanso-after-review.zip');k2=kanso_meta(N/'kanso-restored-next-edit.zip')
def media_counter(a): return collections.Counter((x['name'],x['mime'],x['bytes']) for x in a['media'])
out={'observedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':'Native archive record and attachment metadata only; visible browser original previews and native downloads are separate evidence. No new checksums or fingerprints.','atlas':{'input':a0,'beforeRestoreExport':a1,'afterRestoreNextEditExport':a2,'originalMediaMetadataRetained':media_counter(a0)==media_counter(a2)},'kanso':{'input':k0,'beforeRestoreExport':k1,'afterRestoreNextEditExport':k2,'originalAttachmentMetadataRetained':all(media_counter(k2)[x]>=n for x,n in media_counter(k0).items())},'downloads':[]}
for p in sorted(N.iterdir()):
 if p.suffix.lower() in ['.png','.csv','.txt']:
  v={'file':p.name,'bytes':p.stat().st_size}
  if p.suffix=='.png':
   b=p.read_bytes();v['nativeDimensions']=list(struct.unpack('>II',b[16:24]))
  out['downloads'].append(v)
(E/'native-output-observations.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
shutil.copyfile(ai,N/'input-atlas-clean-authored-full.atlas')
shutil.copyfile(ki,N/'input-kanso-with-unsent-draft.zip')
print(json.dumps({'atlasRecords':a2['recordCount'],'atlasMedia':len(a2['media']),'kansoNotes':k2['notes'],'kansoAttachments':k2['attachments'],'kansoCaptureDrafts':k2['captureDrafts'],'atlasOriginalMetadataRetained':out['atlas']['originalMediaMetadataRetained'],'kansoOriginalMetadataRetained':out['kanso']['originalAttachmentMetadataRetained'],'diskPercent':round(shutil.disk_usage(R).used/shutil.disk_usage(R).total*100,2)},ensure_ascii=False))
