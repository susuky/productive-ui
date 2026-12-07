#!/usr/bin/env python3
"""Merge Atlas178 native editing fixes and the observed control refinements."""
from pathlib import Path
import json,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-171';E=R/'evidence/v08/release-checks/integration-171'
S=R/'docs/reviews/v08/atlas-evolution-178'
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.80
changes={};applied=[]
for row in json.loads((S/'source-manifest-candidate2.json').read_text()):
 rel=row['path'];base=Path(row['before']).read_text();desired=Path(row['after']).read_text();current=(A/rel).read_text();merged=current
 if rel.endswith('SetLogger.tsx'):
  oldlines=base.splitlines(True);newlines=desired.splitlines(True)
  for op,i,j,k,l in difflib.SequenceMatcher(None,oldlines,newlines,autojunk=False).get_opcodes():
   if op=='equal':continue
   old=''.join(oldlines[i:j]);new=''.join(newlines[k:l])
   if not old:
    old=''.join(oldlines[i:i+2]);new=new+old
   assert old and merged.count(old)==1,(rel,'Overlapping change',old[:100])
   merged=merged.replace(old,new,1);applied.append({'path':rel,'old':old,'new':new})
 elif rel.endswith('shell.css'):
  assert desired.startswith(base),'Expected the isolated sync label rule'
  delta=desired[len(base):];assert delta.strip() and delta not in current;merged=current+delta
 elif rel.endswith('App.tsx'):
  oldlines=base.splitlines(True);newlines=desired.splitlines(True)
  for op,i,j,k,l in difflib.SequenceMatcher(None,oldlines,newlines,autojunk=False).get_opcodes():
   if op=='equal':continue
   old=''.join(oldlines[i:j]);new=''.join(newlines[k:l])
   if '<ActivityProvider' in old:
    start='<span className="status-dot"/>';end='</button></ShellSyncStatus>'
    a=old.index(start);b=old.index(end,a)
    c=new.index(start);d=new.index(end,c)
    old=old[a:b];new=new[c:d]
   if not old:
    old=''.join(oldlines[i:i+2]);new=new+old
   assert old and merged.count(old)==1,(rel,'Non-unique change',old[:100])
   merged=merged.replace(old,new,1);applied.append({'path':rel,'old':old,'new':new})
 else:raise AssertionError(rel)
 changes[rel]=(current,merged)
rel='apps/web/src/pages/Training.tsx';before=(A/rel).read_text()
old='<Button kind="primary" data-ux-action="start_workout" onClick={this.start}><Icon name="plus"/>{t("新增訓練紀錄")}</Button>'
new='<Button kind="primary" data-ux-action="start_workout" aria-label={t("新增訓練紀錄")} onClick={this.start}><Icon name="plus"/>{c("新增訓練", "Add workout", "記録を追加")}</Button>'
assert before.count(old)==1;changes[rel]=(before,before.replace(old,new,1))
rel='apps/web/src/components/PageCoach.tsx';before=(A/rel).read_text()
old='const launcher = !shown && !blocked ?'
assert before.count(old)==1;changes[rel]=(before,before.replace(old,'const launcher = !blocked ?',1))
assert not (E/'final-preimages').exists()
rows=[];patch=[]
for rel,(before,after) in changes.items():
 pre=E/'final-preimages'/rel;post=E/'final-source'/rel
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
 pre.write_text(before);post.write_text(after)
 patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
 rows.append({'path':rel,'before':str(pre),'after':str(post),'beforeBytes':len(before.encode()),'afterBytes':len(after.encode())})
for rel,(before,after) in changes.items():assert (A/rel).read_text()==before
for rel,(before,after) in changes.items():(A/rel).write_text(after)
(D/'final-native-editing-and-controls.patch').write_text(''.join(patch))
(E/'final-source-integration.json').write_text(json.dumps({'files':rows,'exactAppEdits':applied,'preservedConcurrentLayout':True,'actualGitIndexTouched':False,'backendChanged':False,'databaseChanged':False,'configurationChanged':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'appliedFiles':len(rows),'paths':list(changes)},ensure_ascii=False),flush=True)
