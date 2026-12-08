from pathlib import Path
import json,zipfile,shutil,os,datetime
root=Path('/home/nvidia/ping/productive-ui');base=root/'evidence/v08/actual-cold-322';private=root/'.artifacts/actual-cold-322/private-traces'
private.mkdir(exist_ok=True);private.chmod(0o700)
rows=[]
for item in json.loads((base/'trace-privacy-inspection.json').read_text()):
 if not item['sensitiveHeaderCounts']:continue
 source=base/item['file'];raw=private/item['file'];shutil.copy2(source,raw);raw.chmod(0o600)
 values=set()
 def collect(x):
  if isinstance(x,dict):
   if str(x.get('name','')).lower() in ['cookie','set-cookie','authorization','proxy-authorization'] and isinstance(x.get('value'),str):values.add(x['value'])
   for k,v in x.items():
    if k.lower()=='cookies' and isinstance(v,list):
     for c in v:
      if isinstance(c,dict) and isinstance(c.get('value'),str):values.add(c['value'])
    collect(v)
  elif isinstance(x,list):
   for v in x:collect(v)
 with zipfile.ZipFile(raw) as z:
  for name in z.namelist():
   if name.endswith(('.trace','.network')):
    for line in z.read(name).splitlines():
     try:collect(json.loads(line))
     except (ValueError,UnicodeError):pass
 replacements=[s.encode() for s in values if len(s)>=12]
 tmp=source.with_suffix('.redacting.zip');count=0
 with zipfile.ZipFile(raw) as zin,zipfile.ZipFile(tmp,'w',compression=zipfile.ZIP_DEFLATED) as zout:
  for info in zin.infolist():
   data=zin.read(info.filename)
   for v in sorted(replacements,key=len,reverse=True):
    count+=data.count(v);data=data.replace(v,b'[PRIVATE SESSION REDACTED]')
   zout.writestr(info,data)
 tmp.replace(source)
 remaining=0
 with zipfile.ZipFile(source) as z:
  for name in z.namelist():
   data=z.read(name)
   remaining+=sum(data.count(v) for v in replacements)
 rows.append({'public':str(source.relative_to(root)),'privateRaw':str(raw.relative_to(root)),'privateMode':'0600; directory0700','headerCounts':item['sensitiveHeaderCounts'],'distinctPrivateValues':len(replacements),'replacements':count,'remainingExactPrivateValues':remaining})
result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'reason':'Preserve private authenticated sessions while retaining original raw traces separately. No business-data or UI evidence was changed.','traces':rows}
(base/'trace-private-session-handling.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2))
