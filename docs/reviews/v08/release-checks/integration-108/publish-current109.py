"""Publish current integrated products, frozen106 judgment and native109 delivery links."""
from pathlib import Path
import json,re,difflib,shutil
from datetime import datetime,timezone
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-108';E=R/'evidence/v08/release-checks/integration-108'
changed={}
def edit(rel,fn):
 p=R/rel;before=p.read_text();after=fn(before);assert before!=after,rel
 snap=E/'publication109-preimages'/rel;snap.parent.mkdir(parents=True,exist_ok=True);assert not snap.exists();snap.write_text(before)
 p.write_text(after);changed[rel]=(before,after)
def readme(s,zh):
 s=s.replace('Kanso98：96.4','Kanso105：93',1) if zh else s.replace('Kanso98 96.4','Kanso105 93',1)
 if not zh:
  s=re.sub(r'^\[Latest sealed UI observations and exact inputs\].*$', '[Latest sealed UI observations and exact inputs](docs/reviews/v08/README.md) connect each independent judgment to the exact product operated, complete native data and subsequent improvements.',s,count=1,flags=re.M)
 rows=[
 ('Training Atlas','Evolution104 已上線：完成紀錄採實際訓練時間、緊湊的今日摘要、對齊的公斤與次數欄位、直接可見的筆記入口。新一輪 cold107 的88.5分與儲存中重載發現保留於公開紀錄。' if zh else 'Evolution104 is deployed: actual workout time, a compact daily summary, aligned weight and repetitions, and a visible note entry. Cold107’s88.5 judgment and interrupted-save finding remain public.','atlas',104),
 ('Kanso','Evolution105 已上線：完整標題與標題說明、兩次操作複製筆記、精簡總覽及可觸及的關閉控制。Cold106 的四篇完整筆記、分類關係與兩個附件通過原生移轉及整個瀏覽器離線重開，獨立評分93。' if zh else 'Evolution105 is deployed: complete titles and captions, two-action native copy, a compact overview and reachable dismissal. Cold106 scores it 93 after four complete notes, native relationships and two attachments survive transfer and a whole-browser offline restart.','kanso',105)]
 for name,description,slug,version in rows:
  label='前後對比、原生操作與部署' if zh else 'Matched views, native actions and deployment'
  pattern=r'^\| '+re.escape(name)+r' \|.*$'
  s,count=re.subn(pattern,lambda m:'| '+name+' | '+description+' | ['+label+'](docs/cases/products/'+slug+'/v08/iteration-'+str(version)+'/README.md) |',s,count=1,flags=re.M);assert count==1,name
 prefix='最新封存評分為' if zh else 'Latest sealed product judgments:'
 line=next(l for l in s.splitlines() if l.startswith(prefix))
 note='[Kanso106](docs/reviews/v08/kanso-cold-106/phase1.md) 以原有門檻判定可日用且達到世界級。五項扣分涉及標題輸入、子頁定位、手機標籤入口、清單欄寬與提示對比；原始失敗及完整資料比對均保留。' if zh else '[Kanso106](docs/reviews/v08/kanso-cold-106/phase1.md) accepts daily use and its preregistered world-class threshold. Five deductions concern title input, child-note orientation, mobile tag access, metadata width and prompt contrast; original failures and complete native comparisons remain available.'
 return s.replace(line,line+'\n\n'+note,1)
edit('README.md',lambda s:readme(s,False));edit('README.zh-TW.md',lambda s:readme(s,True))
def register(s):
 head,tail=s.split('## Earlier sealed UI observations:',1)
 head=head.replace('Kanso99, Atlas107 and ordinary103','Kanso106, Atlas107 and ordinary103',1)
 head=head.replace('| [Kanso actual integrated98](kanso-cold-99/phase1.md) | 96.4/100 | Yes |','| [Kanso actual integrated105](kanso-cold-106/phase1.md) | 93/100 | Yes |',1)
 marker='[Atlas107](atlas-cold-107/phase1.md) records'
 head=head.replace(marker,'[Kanso106](kanso-cold-106/phase1.md) preserves four notes, including 22 paragraphs in five languages, three notebooks, four tags, two links, seven aliases, eight versions and two attachments through fresh native transfer and whole-browser offline use. Its five original deductions and 93/100 judgment remain frozen.\n\n'+marker,1)
 head=head.replace('The new Atlas107 judgment above belongs to integrated104; a separate fresh reviewer is operating integrated Kanso105.','The Atlas107 judgment above belongs to integrated104; Kanso106 independently operates integrated105.')
 head+='[Ordinary evolution109](ordinary-evolution-109/report.md) addresses the frozen103 findings with Stillwork44, bookshop7 and MANRI10. The formal Skill now recognizes the tested Chinese bookshop requests and resolves operating facts through owner configuration. Complete native109 fixtures also pass the integrated canonical routes, fresh native transfer and whole-browser offline replay.\n\n'
 return head+'## Earlier sealed UI observations:'+tail
edit('docs/reviews/v08/README.md',register)
def compare(s):
 old='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-99/phase1.md">Kanso actual integrated98</a></td><td>96.4</td><td>Yes</td></tr>'
 new='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-106/phase1.md">Kanso actual integrated105</a></td><td>93</td><td>Yes</td></tr>'
 assert old in s;s=s.replace(old,new,1)
 return s.replace('Kanso99 preserves four full notes, native relationships, versions and attachment bytes through fresh transfer and whole-browser offline use. It gives first impression, daily workflow, preservation and novice autonomy full marks.','Kanso106 preserves four full notes, their native relationships, eight versions and both attachment bytes through fresh transfer and whole-browser offline use. Its five deductions remain attached to the frozen 93/100 judgment.',1)
edit('docs/compare/index.html',compare)
def cases(s):
 data=json.loads(s.strip().removeprefix('export const cases =').strip().removesuffix(';'));k=next(x for x in data if x['id']=='kanso')
 k['review']='Cold106 independently operates actual integrated105 and freezes 93/100, accepting daily use and its preregistered world-class threshold. Four full notes, native relationships, eight versions and both attachments survive transfer and a whole-browser offline restart. Its five deductions and original failures remain public.'
 k['evidence']=[{'label':'Cold106 frozen actual105 judgment and complete native evidence','href':'../reviews/v08/kanso-cold-106/phase1.md'}]+k['evidence']
 return 'export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n'
edit('docs/cases/product-data.js',cases)
assets=[('evidence/v08/kanso-cold-106/matrix-1440x960-normal-editor.png','docs/work/assets/kanso105-writing.png'),('evidence/v08/ordinary-evolution-109/bookshop-B-catalogue-1440x960-normal.jpg','docs/work/assets/bookshop7.jpg')]
for src,dst in assets:
 assert not (R/dst).exists();shutil.copy2(R/src,R/dst)
def work(s):
 s=s.replace('plain-brief-bookshop/refinement-6/','plain-brief-bookshop/refinement-7/')
 s=s.replace('assets/bookshop6.jpg','assets/bookshop7.jpg')
 s=s.replace('assets/kanso105.jpg','assets/kanso105-writing.png')
 return s.replace("Kanso's readable note overview with complete titles and useful native excerpts","Kanso's actual multilingual writing surface with a native notebook tree, complete title and readable long-form note")
edit('docs/work/index.html',work)
def book(s):
 s=s.replace('refinement-6/','refinement-7/').replace('bookshop-refinement-6-offline.zip','bookshop-refinement-7-offline.zip').replace('work/assets/bookshop6.jpg','work/assets/bookshop7.jpg')
 s=s.replace('https://susuky.github.io/productive-ui/assets/bookshop-59/shelf-desktop.png','https://susuky.github.io/productive-ui/work/assets/bookshop7.jpg')
 old=next(x for x in s.splitlines() if x.startswith('<p>Current refinement5'))
 new='<p>Current refinement7 gives each cover its own illustration, keeps long titles readable in the narrow reservation list and carries the store’s pickup address and hours into each new reservation. Owner settings are available from the existing data menu. The complete local download preserves full records, pickup snapshots and unfinished drafts through native transfer and whole-browser offline reopening. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-109/report.md">Matched alternatives and complete native replay</a>.</p>'
 s=s.replace(old,new,1)
 s=s.replace('<a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-101/report.md">Refinement6 and its complete matched evidence</a> place management and export inside the first frame at 320px with doubled text. Full reservation fields survive native editing, TXT delivery, fresh import and whole-browser offline use.','<a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-109/report.md">Refinement7 and its complete matched evidence</a> preserve the full reservation journey while adding pickup facts and wider long-title space at 320px with doubled text. Full fields, reservation IDs, book relationships, owner settings, pickup snapshots and unfinished drafts survive native editing, TXT delivery, fresh import and whole-browser offline use.',1)
 return s
edit('docs/studies/plain-brief-bookshop/index.html',book)
patch=[]
for rel,(before,after) in changed.items():patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'publication109-current.patch').write_text(''.join(patch))
(E/'publication109-current.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':list(changed),'assets':[{'source':a,'destination':b,'method':'Exact copy of actual operated screenshot'} for a,b in assets],'frozenReviewsChanged':False,'nativeGate':'canonical109/replay-20261206T202646Z/RESULT.json','bookshopLocalFileGate':'bookshop7-portable/verification.json'},ensure_ascii=False,indent=2)+'\n')
print('CURRENT_PUBLICATION109_UPDATED',list(changed),flush=True)
