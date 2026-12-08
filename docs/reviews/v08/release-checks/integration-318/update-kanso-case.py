from pathlib import Path
from PIL import Image
import json,shutil,re
root=Path('/home/nvidia/ping/productive-ui');work=root/'.artifacts/integration-318-exact-source';out=root/'evidence/v08/release-checks/integration-318'
copied=[]
for cohort in ['actual-refinement-323','cue-shoe-cold-316']:
 for prefix in ['docs/reviews/v08','evidence/v08']:
  source=root/prefix/cohort
  for p in sorted(source.rglob('*')):
   if not p.is_file() or any(x.lower() in {'private','profiles','profile','node_modules','.git','__pycache__','traces'} for x in p.relative_to(source).parts) or p.suffix.lower() in {'.pyc','.db','.sqlite','.sqlite3'}:continue
   relative=p.relative_to(root);target=work/relative;target.parent.mkdir(parents=True,exist_ok=True)
   if target.exists() and target.read_bytes()!=p.read_bytes():raise RuntimeError('Unexpected existing file '+str(relative))
   if not target.exists():shutil.copy2(p,target)
   copied.append({'source':str(relative),'bytes':p.stat().st_size})
datafile=work/'docs/cases/product-data.js';old=datafile.read_text();data=json.loads(old.removeprefix('export const cases = ').strip().removesuffix(';'))
case=next(x for x in data if x['id']=='kanso');views=[]
for width,height,label in [(1440,900,'desktop'),(390,844,'phone'),(320,568,'narrow')]:
 for method in ['normal','fixed-root-text200','root-text-spacing200','chrome200']:
  paths={}
  for phase in ['before','after']:
   filename=f'{phase}-{width}-{method}-reading.png'
   original=root/'evidence/v08/actual-refinement-323'/filename
   target=work/'docs/cases/products/kanso/v08/iteration-323'/filename
   target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(original,target);target.chmod(0o644)
   iw,ih=Image.open(original).size
   paths[phase]=str(target.relative_to(work/'docs/cases'));paths[phase+'Dimensions']={'width':iw,'height':ih};paths['original'+phase.title()]=str(original.relative_to(root))
   copied.append({'source':str(original.relative_to(root)),'destination':str(target.relative_to(work)),'bytes':original.stat().st_size,'directBytesEqual':original.read_bytes()==target.read_bytes()})
  note='Same complete14-note workspace,10 original attachments, versions and unfinished capture.'
  if method=='chrome200':note+=f' Native Chrome200: physical{width}×{height}, CSS{width//2}×{height//2}, DPR2.'
  views.append({'id':f'kanso-refinement323-{label}-{method}','label':'Writing · '+label+(' · '+method if method!='normal' else ''),'width':width,'height':height,'viewport':{'width':width,'height':height},'description':'Read and edit the complete original workshop note.','note':note,'beforeRevision':'Frozen candidate308','afterRevision':'Independent complete candidate323',**paths})
case['views']=views+case['views'];case['report']='../reviews/v08/actual-refinement-323/IMPLEMENTATION-SEALED.md';case['beforeCommit']='Frozen complete candidate308';case['afterCommit']='Independent complete candidate323'
datafile.write_text('export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
for relative in ['docs/index.html','docs/work/index.html']:
 p=work/relative;text=p.read_text();before=out/'before-publication'/relative;before.parent.mkdir(parents=True,exist_ok=True)
 if not before.exists():before.write_text(text)
 text=text.replace('products/kanso/v08/iteration-255/after-desktop.png','products/kanso/v08/iteration-323/after-1440-normal-reading.png')
 # The exact current Kanso screenshot is1440×900.
 text=re.sub(r'(<img[^>]+src="[^"]*iteration-323/after-1440-normal-reading.png"[^>]*width=")1440(" height=")960(")',r'\g<1>1440\g<2>900\g<3>',text)
 p.write_text(text)
(out/'kanso323-publication.json').write_text(json.dumps({'copied':copied,'newMatchedViews':len(views),'source':'Frozen actual-refinement323','formalAppMutation':False},indent=2)+'\n')
# Exact oversized original stays available as the already-published release asset.
traceURL='https://github.com/susuky/productive-ui/releases/download/evidence-318/actual-cold-298-main-trace.zip'
releaseRecord={'localOriginal':'evidence/v08/actual-cold-298/main-trace.zip','published':traceURL,'bytes':109568796,'assetState':'uploaded','gitStorage':'release asset'}
(out/'large-archive-location.json').write_text(json.dumps(releaseRecord,indent=2)+'\n')
traceIndex=work/'docs/reviews/v08/actual-cold-298/ORIGINAL-TRACE.md'
traceIndex.write_text('# Original browser trace\n\n[Download the complete original actual-cold-298 trace]('+traceURL+'). The original archive is109,568,796 bytes and is retained as a release asset. The sealed verdict, first failures and original local file are unchanged.\n')
readme=work/'docs/reviews/v08/actual-cold-298/README.md'
if readme.exists():
 before=out/'before-publication/docs/reviews/v08/actual-cold-298/README.md';before.parent.mkdir(parents=True,exist_ok=True)
 if not before.exists():shutil.copy2(readme,before)
 readme.write_text(readme.read_text()+'\n[Complete original browser trace](ORIGINAL-TRACE.md).\n')
print(json.dumps({'copiedFiles':len(copied),'bytes':sum(x['bytes'] for x in copied),'newMatchedViews':len(views),'trace':traceURL}))
