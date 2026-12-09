from pathlib import Path
import json, tarfile, zipfile, shutil, io, os
from datetime import datetime, timezone
root=Path('/home/nvidia/ping/productive-ui')
docs=root/'docs/reviews/v08/release-checks/actual-candidates-341'
evidence=root/'evidence/v08/release-checks/actual-candidates-341'
owned=root/'.artifacts/release-checks/actual-candidates-341'
frozen=root/'.artifacts/actual-refinement-325/frozen'
for p in (docs,evidence,owned):p.mkdir(parents=True,exist_ok=True)
archive325=root/'evidence/v08/actual-refinement-325/atlas325-source-dist.tar.gz'
media_archive=owned/'atlas-static-media-325.tar.gz'
portable="""import original from './atlas-source/apps/web/vite.config.ts';
import {resolve} from 'node:path';
const owned=import.meta.dirname;
export default {...original,root:resolve(owned,'atlas-source/apps/web'),publicDir:resolve(owned,'atlas-public-small'),cacheDir:resolve(owned,'atlas-vite-cache'),build:{...original.build,outDir:resolve(owned,'atlas-dist'),emptyOutDir:true}};
"""
(docs/'atlas-vite-owned.config.mts').write_text(portable)
def source_filter(info):
 if any(part in {'node_modules','.git','.state','__pycache__'} for part in Path(info.name).parts):return None
 return info
with tarfile.open(archive325,'w:gz',compresslevel=6,dereference=False) as archive:
 for name in ['atlas-source','atlas-dist','atlas-public-small','review-tools','atlas-build-used.config.mts']:
  archive.add(frozen/name,arcname=name,filter=source_filter)
 raw=portable.encode()
 info=tarfile.TarInfo('vite-owned.config.mts');info.size=len(raw);info.mode=0o644
 archive.addfile(info,io.BytesIO(raw))
print('atlas source complete',archive325.stat().st_size,flush=True)
with tarfile.open(media_archive,'w:gz',compresslevel=1,dereference=False) as archive:
 archive.add(frozen/'atlas-media',arcname='atlas-media')
print('atlas static media complete',media_archive.stat().st_size,flush=True)
copies=[]
for number in [328,335]:
 source=root/f'.artifacts/actual-refinement-{number}/frozen/kanso{number}-source-dist.tar.gz'
 target=root/f'evidence/v08/actual-refinement-{number}/kanso{number}-source-dist.tar.gz'
 shutil.copy2(source,target)
 copies.append({'source':str(source.relative_to(root)),'public':str(target.relative_to(root)),'bytes':target.stat().st_size,'equal':source.read_bytes()==target.read_bytes()})
print('kanso copies complete',flush=True)

# Reuse322's exact private-session handling on public trace copies.
# Original byte streams are retained in an owned private directory.
privacy=[]
private=owned/'private-traces'
private.mkdir(exist_ok=True);private.chmod(0o700)
for number in [328,335]:
 base=root/f'evidence/v08/actual-refinement-{number}'
 for source in sorted(base.glob('*trace.zip')):
  values=set()
  def collect(value):
   if isinstance(value,dict):
    if str(value.get('name','')).lower() in ['cookie','set-cookie','authorization','proxy-authorization'] and isinstance(value.get('value'),str):values.add(value['value'])
    for key,item in value.items():
     if key.lower()=='cookies' and isinstance(item,list):
      for cookie in item:
       if isinstance(cookie,dict) and isinstance(cookie.get('value'),str):values.add(cookie['value'])
     collect(item)
   elif isinstance(value,list):
    for item in value:collect(item)
  with zipfile.ZipFile(source) as archive:
   for name in archive.namelist():
    if name.endswith(('.trace','.network')):
     for line in archive.read(name).splitlines():
      try:collect(json.loads(line))
      except (ValueError,UnicodeError):pass
  replacements=[v.encode() for v in values if len(v)>=12 and v!='[PRIVATE SESSION REDACTED]']
  if not replacements:
   privacy.append({'public':str(source.relative_to(root)),'distinctPrivateValues':0,'replacements':0,'bytes':source.stat().st_size})
   continue
  raw=private/(str(number)+'-'+source.name)
  assert not raw.exists(),str(raw)
  shutil.copy2(source,raw);raw.chmod(0o600)
  temp=owned/(str(number)+'-'+source.name+'.public')
  count=0
  with zipfile.ZipFile(raw) as zin,zipfile.ZipFile(temp,'w',compression=zipfile.ZIP_DEFLATED) as zout:
   for info in zin.infolist():
    data=zin.read(info.filename)
    for value in sorted(replacements,key=len,reverse=True):
     count+=data.count(value);data=data.replace(value,b'[PRIVATE SESSION REDACTED]')
    zout.writestr(info,data)
  temp.replace(source)
  remaining=0
  with zipfile.ZipFile(source) as archive:
   for info in archive.infolist():
    data=archive.read(info.filename)
    remaining+=sum(data.count(value) for value in replacements)
  assert remaining==0
  privacy.append({'public':str(source.relative_to(root)),'privateOriginal':str(raw.relative_to(root)),'privateMode':'0600; directory0700','originalBytes':raw.stat().st_size,'publicBytes':source.stat().st_size,'distinctPrivateValues':len(replacements),'replacements':count,'remainingExactPrivateValues':remaining})
  print('public trace complete',number,source.name,count,flush=True)
(evidence/'trace-session-publication.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'method':'Existing322 private-session redaction; original traces retained privately. No business-data or UI values changed.','traces':privacy},ensure_ascii=False,indent=2)+'\n')
record={
 'at':datetime.now(timezone.utc).isoformat(),
 'atlasSource':{'path':str(archive325.relative_to(root)),'bytes':archive325.stat().st_size,'frozenSource':str(frozen.relative_to(root)),'portableConfiguration':'vite-owned.config.mts','excluded':'read-only installed node_modules and empty runtime state'},
 'atlasMedia':{'path':str(media_archive.relative_to(root)),'bytes':media_archive.stat().st_size,'files':sum(1 for p in (frozen/'atlas-media').rglob('*') if p.is_file()),'sourceBytes':sum(p.stat().st_size for p in (frozen/'atlas-media').rglob('*') if p.is_file()),'releaseUrl':'https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz'},
 'kansoCopies':copies,
 'largeTrace':{'path':'evidence/v08/actual-refinement-335/after-semantics-full-page-trace.zip','releaseUrl':'https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/after-semantics-full-page-trace.zip'}
}
(evidence/'candidate-archives.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record,ensure_ascii=False),flush=True)
