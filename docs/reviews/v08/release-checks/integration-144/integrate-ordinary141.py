#!/usr/bin/env python3
"""Apply the frozen ordinary141 layout changes to the canonical study pages."""
from pathlib import Path
from datetime import datetime, timezone
import json, re, subprocess, difflib
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-144'
E=R/'evidence/v08/release-checks/integration-144'
W=R/'.artifacts/release-integration-144'
for p in [D,E,W]: p.mkdir(parents=True,exist_ok=True)
manifest=json.loads((R/'evidence/v08/ordinary-evolution-141/manifest.json').read_text())
mergeDir=W/'canonical141-merge'; mergeDir.mkdir(parents=True,exist_ok=True)
changes=[]; records=[]
def merge_text(current,base,candidate,label):
 files=[]
 for suffix,content in [('current',current),('base',base),('candidate',candidate)]:
  p=mergeDir/(label+'-'+suffix);p.write_text(content);files.append(p)
 result=subprocess.run(['git','merge-file','-p',*(str(p) for p in files)],capture_output=True,text=True)
 assert result.returncode==0,(label,result.returncode,result.stdout,result.stderr)
 return result.stdout
for row in manifest['files']:
 assert (R/row['path']).read_bytes()==(R/row['postimage']).read_bytes(),row['path']
 if not row['changed'] or row['product']=='bookshop': continue
 product=row['product']; successor=R/row['path']
 dst=R/('docs/demo' if product=='stillwork' else 'docs/studies/plain-brief-photography')/successor.name
 current=dst.read_text(); base=(R/row['preimage']).read_text(); new=(R/row['postimage']).read_text()
 if product=='photography':
  for prefix in ['../refinement-6/assets/','../refinement-7/assets/']:
   base=base.replace(prefix,'assets/');new=new.replace(prefix,'assets/')
 before=E/'canonical141-preimages'/dst.relative_to(R)
 assert not before.exists(),str(before)
 before.parent.mkdir(parents=True,exist_ok=True);before.write_text(current)
 if dst.name=='sw.js':
  output=current
  for asset in ['demo.js','app.js','evolution.css']:
   output=re.sub(re.escape(asset)+r"\?[^'\"]+",asset+'?v=integration141',output)
  cache='stillwork-canonical-48-v1' if product=='stillwork' else 'manri-canonical-14-v1'
  output,count=re.subn(r"(const CACHE\s*=\s*)['\"][^'\"]+['\"]",lambda m:m[1]+repr(cache),output,count=1)
  assert count==1
 elif dst.suffix=='.html':
  currentHead,currentBody=current.split('</head>',1)
  baseBody=base.split('</head>',1)[1]; newBody=new.split('</head>',1)[1]
  body=merge_text(currentBody,baseBody,newBody,product+'-'+dst.name+'-body')
  head=currentHead
  for asset in ['evolution.css','demo.js' if product=='stillwork' else 'app.js']:
   head=re.sub(r'((?:href|src)=")'+re.escape(asset)+r'(?:\?[^"]*)?(")',lambda m:m[1]+asset+'?v=integration141'+m[2],head)
  output=head+'</head>'+body
 else:
  contrast=''
  if product=='stillwork' and dst.name=='evolution.css':
   match=re.search(r'#inbox-start-form input::placeholder,\s*#inbox-start-form textarea::placeholder\s*\{\s*color:\s*#6c6660;\s*opacity:\s*1;\s*\}',current)
   assert match,'Existing canonical placeholder contrast rule missing'
   contrast=match.group(0); currentForMerge=current[:match.start()]+current[match.end():]
   comment='/* Preserve readable native entry hints on the warm paper surface. */'
   currentForMerge=currentForMerge.replace(comment,'',1).rstrip()+'\n';contrast=comment+'\n'+contrast
  else:currentForMerge=current
  if dst.suffix=='.css':
   currentForMerge=currentForMerge.rstrip()+'\n';base=base.rstrip()+'\n';new=new.rstrip()+'\n'
  output=merge_text(currentForMerge,base,new,product+'-'+dst.name)
  if contrast: output=output.rstrip()+'\n\n'+contrast+'\n'
 if dst.suffix=='.css':output=output.rstrip()+'\n'
 assert not any(line.startswith(('<<<<<<<','=======','>>>>>>>')) for line in output.splitlines()),str(dst)
 after=E/'canonical141-after'/dst.relative_to(R);after.parent.mkdir(parents=True,exist_ok=True);after.write_text(output)
 changes.append((dst,current,output))
 records.append({'path':str(dst.relative_to(R)),'product':product,'before':str(before.relative_to(R)),'base':row['preimage'],'successor':row['path'],'after':str(after.relative_to(R))})
for dst,before,after in changes: assert dst.read_text()==before,str(dst)
patch=[]
for dst,before,after in changes:
 dst.write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(dst.relative_to(R)),tofile='b/'+str(dst.relative_to(R))))
(D/'ordinary141-canonical.patch').write_text(''.join(patch))
(E/'ordinary141-canonical-integration.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':records,'canonicalProducts':['Stillwork48','MANRI14'],'bookshop':'Frozen refinement11 is separately packaged and linked by the canonical case wrapper.','canonicalMetadataRetained':True,'existingStillworkPlaceholderContrastRetained':True,'frozenSuccessorsUnchanged':True},ensure_ascii=False,indent=2)+'\n')
print('CANONICAL141_INTEGRATED',len(changes),flush=True)
