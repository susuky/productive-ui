from pathlib import Path
import json,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-108';E=R/'evidence/v08/release-checks/integration-108'
changed={}
def edit(rel,fn):
 p=R/rel;before=p.read_text();after=fn(before);assert after!=before,rel;p.write_text(after);changed[rel]=(before,after)
for rel,zh in [('README.md',False),('README.zh-TW.md',True)]:
 def change(s,zh=zh):
  s=s.replace('Atlas96：92.75','Atlas104：88.5',1) if zh else s.replace('Atlas96 92.75','Atlas104 88.5',1)
  prefix='最新封存評分為' if zh else 'Latest sealed product judgments:'
  line=next(x for x in s.splitlines() if x.startswith(prefix))
  note='[Atlas107](docs/reviews/v08/atlas-cold-107/phase1.md) 的立即重載測試兩次退回舊筆記，因此未通過；正常完成保存、20筆完整原生紀錄與48條關係的移轉、整個瀏覽器關閉後離線續用均通過。後續修正另行記錄。' if zh else '[Atlas107](docs/reviews/v08/atlas-cold-107/phase1.md) fails its immediate-reload note-edit replay twice and does not pass its world-class rule. Confirmed-save control runs, transfer of20 complete native records and48 relationships, and whole-browser offline continuation pass. The subsequent repair has its own record.'
  return s.replace(line,line+'\n\n'+note,1)
 edit(rel,change)
def register(s):
 head,tail=s.split('## Earlier sealed UI observations:',1)
 head=head.replace('Kanso99, Atlas100 and ordinary103','Kanso99, Atlas107 and ordinary103',1)
 head=head.replace('| [Training Atlas actual integrated96](atlas-cold-100/phase1.md) | 92.75/100 | Yes |','| [Training Atlas actual integrated104](atlas-cold-107/phase1.md) | 88.5/100 | No |')
 marker='Ordinary103 froze its UI scores'
 note='[Atlas107](atlas-cold-107/phase1.md) records two immediate-reload note reversals, including a shorter reproduction without Undo/Redo or viewport changes. Its700ms confirmed-save control retains the full edit. All20 native record payloads, IDs, ordering and48 relationships survive fresh native transfer; both full notes and training data survive a whole-browser offline restart. Its original88.5 score and blocker remain frozen while a subsequent implementation addresses the observed interruption.\n\n'
 head=head.replace(marker,note+marker,1)
 head=head.replace('Fresh reviewers operate those actual integrated builds independently.','The new Atlas107 judgment above belongs to integrated104; a separate fresh reviewer is operating integrated Kanso105.')
 return head+'## Earlier sealed UI observations:'+tail
edit('docs/reviews/v08/README.md',register)
def compare(s):
 old='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-100/phase1.md">Training Atlas actual integrated96</a></td><td>92.75</td><td>Yes</td></tr>'
 new='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-107/phase1.md">Training Atlas actual integrated104</a></td><td>88.5</td><td>No</td></tr>'
 assert old in s;s=s.replace(old,new,1)
 return s.replace('Atlas100 preserves12 native records and1004 payload leaves;','Atlas107 preserves20 native records and48 relationships through native transfer and whole-browser offline continuation; its two immediate-reload note reversals fail its world-class gate;',1)
edit('docs/compare/index.html',compare)
p=R/'docs/cases/product-data.js';raw=p.read_text();data=json.loads(raw.strip().removeprefix('export const cases =').strip().removesuffix(';'));a=next(x for x in data if x['id']=='atlas')
a['review']='Cold107 independently operated actual integrated104 and froze88.5/100 with world-classNo. Two immediate-reload note edits return to the previous text. Confirmed-save controls,20-record/48-relationship native transfer and whole-browser offline continuation pass. The original judgment and subsequent repair remain separately recorded.'
a['evidence']=[{'label':'Cold107 frozen actual104 UI judgment and complete native evidence','href':'../reviews/v08/atlas-cold-107/phase1.md'}]+a['evidence']
edit('docs/cases/product-data.js',lambda _:'export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
patch=[]
for rel,(before,after) in changed.items():patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'frozen-review107-publication.patch').write_text(''.join(patch))
(E/'review107-publication.json').write_text(json.dumps({'score':88.5,'worldClass':False,'frozenInput':'actual Atlas104','files':list(changed),'originalReviewChanged':False},indent=2)+'\n')
print('REVIEW107_PUBLISHED_IN_WORKTREE',list(changed))
