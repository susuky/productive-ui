from pathlib import Path
from datetime import datetime,timezone
import json,shutil,sys,os
BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[2]
mapping=json.loads((BASE/'private/assignments.json').read_text())
ids=sys.argv[1:];assert ids
progress_path=BASE/'progress.json'
progress=json.loads(progress_path.read_text())
for rid in ids:
 row=next(x for x in mapping if x['id']==rid)
 src=BASE/'runs'/rid;dest=ROOT/'arena/transfer-ninth/firsts'/rid
 assert not dest.exists(), 'Preserve a stopped first exactly once'
 dest.mkdir(parents=True)
 for name in ['delivery.json','dispatch-request.json','dispatch-acknowledgement.json','RUN.md']:
  if (src/name).is_file():shutil.copy2(src/name,dest/name)
 for name in ['site','output']:
  if (src/name).is_dir():
   shutil.copytree(src/name,dest/name,copy_function=os.link,ignore=shutil.ignore_patterns('node_modules','__pycache__','browser-profile','profiles','user-data','org.chromium.*','chrome-probe','.config'),ignore_dangling_symlinks=True)
 delivery=json.loads((dest/'delivery.json').read_text()) if (dest/'delivery.json').is_file() else None
 state='delivered' if delivery is not None and (dest/'site/index.html').is_file() else 'incomplete'
 stamp=datetime.now(timezone.utc).isoformat()
 (dest/'capture.json').write_text(json.dumps({'status':state,'preservedAt':stamp,'originalEntry':delivery.get('entry') if delivery else None,'publishedEntry':'site/index.html','method':'Hardlink stopped site/output to preserve first files without duplication; subsequent fixes require separate copies.'},indent=2)+'\n')
 next(x for x in progress['runs'] if x['id']==rid).update(state=state,preservedAt=stamp,delivery=delivery)
progress['preserved']=sum((ROOT/'arena/transfer-ninth/firsts'/x['id']/'capture.json').exists() for x in mapping)
progress['remaining']=len(mapping)-progress['preserved']
progress_path.write_text(json.dumps(progress,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'captured':ids,'preserved':progress['preserved'],'remaining':progress['remaining']}))
