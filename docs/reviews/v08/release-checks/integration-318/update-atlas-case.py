from pathlib import Path
from PIL import Image
import json,shutil,re
root=Path('/home/nvidia/ping/productive-ui');work=root/'.artifacts/integration-318-exact-source';out=root/'evidence/v08/release-checks/integration-318'
copied=[]
for prefix in ['docs/reviews/v08','evidence/v08']:
 source=root/prefix/'actual-refinement-314'
 for p in sorted(source.rglob('*')):
  if not p.is_file() or any(x.lower() in {'private','profiles','profile','node_modules','.git','__pycache__','traces'} for x in p.relative_to(source).parts) or p.suffix.lower() in {'.pyc','.db','.sqlite','.sqlite3'}:continue
  relative=p.relative_to(root);target=work/relative;target.parent.mkdir(parents=True,exist_ok=True)
  if target.exists() and target.read_bytes()!=p.read_bytes():raise RuntimeError('Unexpected existing candidate '+str(relative))
  if not target.exists():shutil.copy2(p,target)
  copied.append({'source':str(relative),'bytes':p.stat().st_size})
datafile=work/'docs/cases/product-data.js'
before=datafile.read_text()
data=json.loads(before.removeprefix('export const cases = ').strip().removesuffix(';'))
case=next(x for x in data if x['id']=='atlas')
views=[]
for dims,label in [('1440x900','desktop'),('390x844','phone'),('320x568','narrow')]:
 for method in ['normal','fixed-root-text200','root-text200']:
  paths={}
  for phase,prefix in [('before','baseline'),('after','after')]:
   original=root/'evidence/v08/actual-refinement-314/screenshots'/f'{prefix}-today-{method}-{dims}.jpg'
   target=work/'docs/cases/products/training-atlas/v08/iteration-314'/f'{phase}-today-{method}-{dims}.jpg'
   target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(original,target);target.chmod(0o644)
   width,height=Image.open(original).size
   paths[phase]=str(target.relative_to(work/'docs/cases'));paths[phase+'Dimensions']={'width':width,'height':height};paths['original'+phase.title()]=str(original.relative_to(root))
   copied.append({'source':str(original.relative_to(root)),'destination':str(target.relative_to(work)),'bytes':original.stat().st_size,'directBytesEqual':original.read_bytes()==target.read_bytes()})
  width,height=map(int,dims.split('x'))
  views.append({'id':'atlas-refinement314-today-'+label+'-'+method,'label':'Today · '+label+(' · '+method if method!='normal' else ''),'width':width,'height':height,'viewport':{'width':width,'height':height},'description':'Same complete108-record workspace, three original files and pending plan.','note':'Matched Today composition from build second. The final fifth build retains this composition and completes popup/focus repairs; its exact evidence is linked in the report.','beforeRevision':'Frozen integration312','afterRevision':'Independent candidate314',**paths})
case['views']=views+case['views'];case['report']='../reviews/v08/actual-refinement-314/HANDOFF.md';case['beforeCommit']='Frozen integration312';case['afterCommit']='Independent complete candidate314'
if isinstance(case.get('evidence'),list):
 case['evidence']=[{'label':'Current complete workflow and native transfers','href':'../reviews/v08/actual-refinement-314/HANDOFF.md'},{'label':'Matched views, first failures and final controls','href':'../reviews/v08/actual-refinement-314/EVIDENCE-INDEX.md'}]+case['evidence']
preimage=out/'before-publication/docs/cases/product-data.js';preimage.parent.mkdir(parents=True,exist_ok=True);preimage.write_text(before)
datafile.write_text('export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
for relative in ['docs/index.html','docs/work/index.html','docs/cases/index.html']:
 p=work/relative;text=p.read_text();old=out/'before-publication'/relative;old.parent.mkdir(parents=True,exist_ok=True)
 if not old.exists():old.write_text(text)
 text=text.replace('products/training-atlas/v08/iteration-257/after-today-desktop.png','products/training-atlas/v08/iteration-314/after-today-normal-1440x900.jpg')
 text=text.replace('products/training-atlas/v08/iteration-257/before-today-desktop.png','products/training-atlas/v08/iteration-314/before-today-normal-1440x900.jpg')
 text=text.replace('Same complete91-record workspace and three original files, Today view and viewport.','Same complete108-record workspace, three original files and pending plan.')
 p.write_text(text)
(out/'atlas314-publication.json').write_text(json.dumps({'copied':copied,'newMatchedViews':len(views),'source':'Frozen actual-refinement314','formalAppMutation':False},indent=2)+'\n')
print(json.dumps({'copiedFiles':len(copied),'bytes':sum(x['bytes'] for x in copied),'newMatchedViews':len(views)}))
