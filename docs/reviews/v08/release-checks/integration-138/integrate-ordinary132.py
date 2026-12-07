#!/usr/bin/env python3
"""Integrate frozen132 successors while retaining canonical metadata and existing fixes."""
from pathlib import Path
from datetime import datetime,timezone
import json,re,subprocess,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-138'
E=R/'evidence/v08/release-checks/integration-138'
W=R/'.artifacts/release-integration-138'
sourceManifest=json.loads((R/'docs/reviews/v08/ordinary-evolution-132/source-manifest.json').read_text())
manifest={'successors':[{'change':'changed' if row['changed'] else 'copied unchanged','successor':row['path'],'afterSnapshot':row['sourceAfter'],'beforeSnapshot':row['sourceBefore']} for row in sourceManifest['files']]}
changes=[];records=[]
mergeDir=W/'canonical132-merge';mergeDir.mkdir(parents=True,exist_ok=True)
def merge_text(current,base,new,label):
 files=[]
 for suffix,content in [('current',current),('base',base),('candidate',new)]:
  p=mergeDir/(label+'-'+suffix);p.write_text(content);files.append(p)
 result=subprocess.run(['git','merge-file','-p',*(str(p) for p in files)],capture_output=True,text=True)
 assert result.returncode==0,(label,result.returncode,result.stdout,result.stderr)
 return result.stdout
for row in manifest['successors']:
 if row['change']=='copied unchanged' or 'plain-brief-bookshop' in row['successor']:continue
 successor=R/row['successor'];assert successor.read_bytes()==(R/row['afterSnapshot']).read_bytes()
 product='stillwork' if '/stillwork/' in row['successor'] else 'photography'
 dst=R/('docs/demo' if product=='stillwork' else 'docs/studies/plain-brief-photography')/successor.name
 new=successor.read_text();current=dst.read_text() if dst.exists() else ''
 base=(R/row['beforeSnapshot']).read_text() if row['beforeSnapshot'] else ''
 if product=='photography':
  for prefix in ['../refinement-6/assets/','../refinement-7/assets/']:
   base=base.replace(prefix,'assets/');new=new.replace(prefix,'assets/')
 savedBefore=E/'canonical132-preimages'/dst.relative_to(R);savedBefore.parent.mkdir(parents=True,exist_ok=True)
 if savedBefore.exists():assert savedBefore.read_text()==current,str(savedBefore)
 else:savedBefore.write_text(current)
 if row['change']=='added':
  assert not dst.exists(),str(dst)
  output=new
 elif dst.name=='sw.js':
  output=current
  for asset in ['demo.js','app.js','evolution.css']:
   output=re.sub(re.escape(asset)+r'\?[^\'"]+',asset+'?v=integration132',output)
  cache='stillwork-canonical-47-v1' if product=='stillwork' else 'manri-canonical-13-v1'
  output,count=re.subn(r"(const CACHE\s*=\s*)['\"][^'\"]+['\"]",lambda m:m[1]+repr(cache),output,count=1);assert count==1
  if product=='photography':
   assert 'owner-config.js' in new and 'owner-config.js' in current
 elif dst.suffix=='.html':
  currentHead,currentBody=current.split('</head>',1);baseBody=base.split('</head>',1)[1];newBody=new.split('</head>',1)[1]
  body=merge_text(currentBody,baseBody,newBody,product+'-'+dst.name+'-body')
  head=currentHead
  for asset in ['evolution.css','demo.js' if product=='stillwork' else 'app.js']:
   head=re.sub(r'((?:href|src)=")'+re.escape(asset)+r'(?:\?[^"]*)?(")',lambda m:m[1]+asset+'?v=integration132'+m[2],head)
  if dst.name=='index.html' and product=='photography':
   assert 'owner-config.js' in new.split('</head>',1)[0]
   if 'owner-config.js' not in head:
    assert '<script src="app.js' in head
    head=head.replace('<script src="app.js','<script src="owner-config.js" defer></script><script src="app.js',1)
  output=head+'</head>'+body
 else:
  contrast=''
  if product=='stillwork' and dst.name=='evolution.css':
   match=re.search(r'#inbox-start-form input::placeholder,\s*#inbox-start-form textarea::placeholder\s*\{\s*color:\s*#6c6660;\s*opacity:\s*1;\s*\}',current)
   assert match,'Existing canonical contrast rule missing'
   contrast=match.group(0);currentForMerge=current[:match.start()]+current[match.end():]
   comment='/* Preserve readable native entry hints on the warm paper surface. */'
   currentForMerge=currentForMerge.replace(comment,'',1).rstrip()+'\n'
   contrast=comment+'\n'+contrast
  else:currentForMerge=current
  if dst.suffix=='.css':
   currentForMerge=currentForMerge.rstrip()+'\n';base=base.rstrip()+'\n';new=new.rstrip()+'\n'
  output=merge_text(currentForMerge,base,new,product+'-'+dst.name)
  if contrast:output=output.rstrip()+'\n\n'+contrast+'\n'
 if dst.suffix=='.css':output=output.rstrip()+'\n'
 assert not any(line.startswith(('<<<<<<<','=======','>>>>>>>')) for line in output.splitlines()),str(dst)
 after=E/'canonical132-after'/dst.relative_to(R);after.parent.mkdir(parents=True,exist_ok=True);after.write_text(output)
 changes.append((dst,current,output))
 records.append({'path':str(dst.relative_to(R)),'product':product,'before':str(savedBefore.relative_to(R)),'base':row['beforeSnapshot'],'successor':row['successor'],'after':str(after.relative_to(R)),'newFile':row['change']=='added'})
for row in records:
 if not row['newFile']:assert (R/row['path']).read_text()==(R/row['before']).read_text(),row['path']
 else:assert not (R/row['path']).exists(),row['path']
patch=[]
for dst,before,after in changes:
 dst.write_text(after);patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(dst.relative_to(R)),tofile='b/'+str(dst.relative_to(R))))
(D/'ordinary132-canonical.patch').write_text(''.join(patch))
(E/'ordinary132-canonical-integration.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':records,'canonicalProducts':['Stillwork47','MANRI13'],'bookshop':'Frozen refinement10 remains the native product linked by the canonical case wrapper.','canonicalMetadataRetained':True,'existingStillworkPlaceholderContrastRetained':True,'frozenSuccessorsUnchanged':True},ensure_ascii=False,indent=2)+'\n')
print('CANONICAL132_INTEGRATED',len(changes),flush=True)
