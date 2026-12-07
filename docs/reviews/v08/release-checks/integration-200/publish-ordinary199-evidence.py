from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-200';E=R/'evidence/v08/release-checks/integration-200'
first=json.loads((E/'ordinary-native-qualified/verification.json').read_text())
last=json.loads((E/'ordinary-native-completion/verification.json').read_text())
assert last['complete']
views=first['views']+last['views']
assert {v['label']for v in views}=={'stillwork-canonical','stillwork-archive','manri-canonical','manri-archive'}
assert len(views)==4 and all(v['offlinePathAssetsAndFullNativeExport']and not v['pageErrors']for v in views)
receipt={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'views':views,'previousAttemptsPreserved':['ordinary-native/verification.json','ordinary-native-qualified/verification.json'],'harnessCorrections':['Original Stillwork native attachment field is dataURL; MANRI uses dataUrl. Full-object equality preceded this byte-inspection correction.','A real MANRI typing/Undo/Save updates savedAt and updatedAt. Every difference is recorded, both new timestamps are bounded by the actual operation, and all other fields remain exact. The offline reload is compared to that saved object.']}
(E/'ordinary199-native-completion.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
def alter(rel,fn):
 p=R/rel;before=p.read_text();after=fn(before);assert before!=after,rel
 for folder,body in [('public-before',before),('public-after',after)]:
  out=E/folder/rel;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(body)
 changes.append((p,before,after))
changes=[]
new_en="| Stillwork 53 / 頁邊 16 / MANRI 20 | Stillwork's cold form is 237.625 px shorter, follows Subject → Message → Name → Email, and shows all four transfer actions. MANRI uses one native Undo/Redo for a complete six-character phrase. Full original workspaces and original PNGs pass fresh transfer, next editing, actual Chrome 200%, descendant text 2× and whole-browser offline reopening in evolution199; canonical and archived paths pass complete native replay in integration200. These new 53/20 implementations have no new independent score. | [199 before/after and full native evidence](PREFIXordinary-evolution-199/README.md) · [200 integration](PREFIXrelease-checks/integration-200/README.md) |"
new_zh="| Stillwork 53／頁邊 16／MANRI 20 | Stillwork 初始表單縮短 237.625 px，鍵盤順序為主旨 → 內容 → 姓名 → Email，移轉選單四個操作完整呈現。MANRI 以一次原生 Undo／Redo 處理完整六字元輸入。199 完整原稿與原圖通過移轉、下一次編輯、Chrome 200%、實際文字 2× 與全瀏覽器離線重開；200 正式及封存路徑再通過完整原生重播。53／20 尚無新的獨立評分。 | [199 前後對比與完整證據](docs/reviews/v08/ordinary-evolution-199/README.md) · [200 整合](docs/reviews/v08/release-checks/integration-200/README.md) |"
for rel,prefix in [('README.md','docs/reviews/v08/'),('docs/reviews/v08/README.md','')]:
 def update(text,prefix=prefix):
  old=next(x for x in text.splitlines()if x.startswith('| Stillwork 52 / 頁邊 16 / MANRI 19 | Current public entries.'))
  prior=old.replace('| Stillwork 52 /','| Reviewed Stillwork 52 /',1).replace('Current public entries.','Exact previously reviewed entries.',1)
  return text.replace(old,new_en.replace('PREFIX',prefix)+'\n'+prior,1).replace('Later 177 work is unfinished.','The 177 task is archived.').replace('Kanso 177 is unfinished.','Kanso 177 is archived.')
 alter(rel,update)
def zh(text):
 old=next(x for x in text.splitlines()if x.startswith('| Stillwork 52／頁邊 16／MANRI 19 | 目前公開入口。'))
 prior=old.replace('| Stillwork 52／','| 已評審的 Stillwork 52／',1).replace('目前公開入口。','先前確切受評版本。',1)
 return text.replace(old,new_zh+'\n'+prior,1)
alter('README.zh-TW.md',zh)
link='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'
new_li='<li><strong>Stillwork 53, Book 16 and MANRI 20</strong> — current public entries. Stillwork reduces its cold form by 237.625 px, orders native focus as Subject → Message → Name → Email, and presents all four transfer actions. MANRI preserves native Undo/Redo grouping for a complete six-character phrase. Evolution 199 retains full original text, relationships and PNGs through transfer, next edits, actual Chrome 200%, descendant text 2× and whole-browser offline reopening. Canonical and archived 53/20 paths pass full native transfer and offline re-export in integration 200. <a href="'+link+'ordinary-evolution-199/README.md">Before/after and complete originals</a> · <a href="'+link+'release-checks/integration-200/README.md">Exact integrated source</a>. These new 53/20 implementations have no new independent score.</li>'
for rel in ['docs/compare/index.html','docs/evidence/index.html']:
 def html(text):
  before_table=str(BeautifulSoup(text,'html.parser').select_one('#current-reviews'))
  anchor='<li><strong>Stillwork 52, Book 16 and MANRI 19</strong> — current public entries.'
  assert text.count(anchor)==1
  changed=text.replace(anchor,new_li+'<li><strong>Reviewed Stillwork 52, Book 16 and MANRI 19</strong> — exact previously reviewed entries.',1)
  # Existing sealed UI judgments and their entire section remain byte-equivalent at this step.
  assert str(BeautifulSoup(changed,'html.parser').select_one('#current-reviews'))==before_table
  changed=changed.replace('Kanso 177 work is unfinished.','Kanso 177 is archived.')
  soup=BeautifulSoup(changed,'html.parser');node=soup.select_one('script[type="application/ld+json"]');old=node.get_text();data=json.loads(old)
  for tail in ['ordinary-evolution-199/README.md','release-checks/integration-200/README.md']:
   url=link+tail
   if url not in data.setdefault('citation',[]):data['citation'].append(url)
  return changed.replace(old,json.dumps(data,ensure_ascii=False,separators=(',',':')),1)
 alter(rel,html)
def llms(text):
 marker='## Current deployed products\n'
 assert text.count(marker)==1
 row='\n- [Current Stillwork53 / MANRI20 integration]('+link+'release-checks/integration-200/README.md): Stillwork cold-form height852→614.375px and all four transfer actions visible; Subject→Message→Name→Email focus order. MANRI one native Undo/Redo handles a complete six-character phrase. [Full before/after and original-data evidence]('+link+'ordinary-evolution-199/README.md). Native complete-object and original-PNG transfer, next editing, Chrome200%, actual descendant text2× and whole-browser cold offline replay pass. New53/20 builds have no new independent score; cold197 scores remain attached to52/16/19.\n'
 return text.replace(marker,marker+row,1).replace('[Current Stillwork52 native source]','[Reviewed Stillwork52 native source]').replace('[Current Stillwork52 / Book16 integration]','[Stillwork52 / current Book16 integration]').replace('[Current MANRI19 source]','[Reviewed MANRI19 source]').replace('[Current MANRI19 canonical integration]','[Reviewed MANRI19 canonical integration]')
alter('docs/llms.txt',llms)
patch=[]
for p,before,after in changes:assert p.read_text()==before
for p,before,after in changes:
 p.write_text(after);patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(p.relative_to(R)),tofile='b/'+str(p.relative_to(R)),n=3))
(D/'public199-integration.patch').write_text(''.join(patch))
(E/'public199-update.json').write_text(json.dumps({'at':receipt['at'],'changed':[str(p.relative_to(R))for p,_,_ in changes],'sealedScoresUnchanged':True,'newScoreAssigned':False,'newOriginalImagesCopied':False},indent=2)+'\n')
print(json.dumps({'nativeViewsPassed':len(views),'publicFilesUpdated':len(changes),'at':receipt['at']}))
