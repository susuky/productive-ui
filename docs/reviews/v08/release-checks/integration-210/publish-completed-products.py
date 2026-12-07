from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-210';E=R/'evidence/v08/release-checks/integration-210';W=R/'.artifacts/release-integration-210'
assert json.loads((E/'promotion.json').read_text())['complete']
native=json.loads((E/'canonical-native/verification.json').read_text());assert len(native['views'])==2 and all(not x['pageErrors']for x in native['views'])
assert json.loads((E/'canonical-frame-qualified/verification.json').read_text())['complete']
receipt=E/'public-update.json';assert not receipt.exists()
changes=[]
def alter(rel,fn):
 before=(R/rel).read_text();after=fn(before);assert before!=after,rel;changes.append((rel,before,after))
for rel,draft in [('README.md','readme-en.md'),('README.zh-TW.md','readme-zh.md')]:
 alter(rel,lambda old,draft=draft:(W/draft).read_text())
ordinary='| Stillwork 54 / 頁邊 17 / MANRI 21 | Compact native writing fields and attached-file rows bring the next useful work forward; the bookshop desk removes repeated framing and keeps full action labels. Complete original work, real native editing and whole-browser offline continuation pass. | [206 matched evidence](../../ordinary-evolution-206/index.md) |'
# The review-register links are relative to docs/reviews/v08, not this helper.
ordinary=ordinary.replace('../../ordinary-evolution-206/','ordinary-evolution-206/')
frame='| Frame Studio 207 | Complete ordered records, drafts and selected settings survive native restoration. Visible status Redo shares the existing save area; 320px material choices shrink from288.38 to136.34px while full notes, original images and exact quote calculations remain. | [Complete refinement](frame-evolution-207/report.md) · [Canonical integration](release-checks/integration-210/README.md) |'
morrow='| Morrow refinement4 | Full-width phone titles and a compact artwork band bring Copies56.22px earlier at320px; actual2× text reaches it39.19px earlier. The desktop job rail expands with real text. Original artwork and complete native work survive cold offline editing. | [206 before/after](ordinary-evolution-206/index.md) · [Operate](https://susuky.github.io/productive-ui/studies/morrow-press/refinement-4/) |'
def register(s):
 anchor='| Training Atlas 202 |';assert s.count(anchor)==1
 s=s.replace(anchor,ordinary+'\n'+frame+'\n'+morrow+'\n'+anchor,1)
 s=s.replace('| Stillwork 53 / 頁邊 16 / MANRI 20 |','| Reviewed Stillwork 53 / 頁邊 16 / MANRI 20 |',1).replace('| Frame Studio 201 |','| Reviewed Frame Studio 201 |',1).replace('| Morrow refinement 3 |','| Reviewed Morrow refinement 3 |',1)
 return s
alter('docs/reviews/v08/README.md',register)
link='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'
li='<li><strong>Stillwork54 / Book17 / MANRI21 / Morrow4</strong> — shorter initial fields, compact original-file presentation, a focused reservation desk and readable enlarged-text work. Full original native data and whole-browser offline continuation pass. <a href="'+link+'ordinary-evolution-206/index.md">Matched before/after and original work</a>.</li><li><strong>Frame Studio207</strong> — ordered native workspace restoration, visible status Redo, compact long-title queue, two-column phone material choices and complete exact quote details. <a href="../studies/frame-studio/">Operate the framing workbench</a> · <a href="'+link+'frame-evolution-207/report.md">Source and measured improvement</a>.</li>'
for rel in ['docs/compare/index.html','docs/evidence/index.html']:
 def summary(s):
  anchor='<li><strong>Training Atlas 202</strong>';assert s.count(anchor)==1
  s=s.replace(anchor,li+anchor,1).replace('<li><strong>Frame Studio 201</strong>','<li><strong>Reviewed Frame Studio 201</strong>',1)
  soup=BeautifulSoup(s,'html.parser');node=soup.select_one('script[type="application/ld+json"]');raw=node.get_text();data=json.loads(raw)
  for path in ['ordinary-evolution-206/index.md','frame-evolution-207/report.md','release-checks/integration-210/README.md']:
   if link+path not in data.setdefault('citation',[]):data['citation'].append(link+path)
  return s.replace(raw,json.dumps(data,ensure_ascii=False,separators=(',',':')),1)
 alter(rel,summary)
def llms(s):
 anchor='## Current deployed products\n';assert s.count(anchor)==1
 entries='\n- [Current Stillwork54 / Book17 / MANRI21 / Morrow4]('+link+'ordinary-evolution-206/index.md): Native content-sized fields, compact original-file presentation, a focused reservation desk and full-width phone titles. Complete original data and media, native editing, whole-browser cold offline continuation and the13-file570897-byte Book17 portable edition pass.\n- [Current Frame Studio207]('+link+'frame-evolution-207/report.md): Exact complete ordered records/drafts/settings roundtrip; visible statusRedo; compact320px material grid and long-title queue; original image inspection and full customer quotes. [Canonical integration]('+link+'release-checks/integration-210/README.md).\n'
 s=s.replace(anchor,anchor+entries,1)
 s=s.replace('[Current Stillwork53 / MANRI20 integration]','[Reviewed Stillwork53 / MANRI20 integration]',1).replace('[Morrow refinement 3]','[Reviewed Morrow refinement3]',1).replace('[Frame Studio ordinary brief]','[Reviewed Frame Studio ordinary brief]',1)
 return s
alter('docs/llms.txt',llms)
images=[
 ('evidence/v08/release-checks/integration-210/canonical-native/stillwork-1440.jpg','docs/work/assets/stillwork54.jpg'),
 ('evidence/v08/release-checks/integration-210/canonical-native/manri21-gallery.jpg','docs/work/assets/manri21.jpg'),
 ('evidence/v08/ordinary-evolution-206/bookshop-after-empty-1440.jpg','docs/work/assets/bookshop17.jpg'),
 ('evidence/v08/ordinary-evolution-206/morrow-after-empty-1440.jpg','docs/work/assets/morrow4.jpg'),
 ('evidence/v08/release-checks/integration-210/canonical-frame-qualified/frame207-gallery.png','docs/work/assets/frame207.png')]
for source,dest in images:assert(R/source).is_file()and not(R/dest).exists(),(source,dest)
def gallery(s):
 assert s.count('All <span>11</span>')==1 and s.count('>11 projects<')==1
 s=s.replace('Explore eleven interfaces','Explore twelve interfaces').replace('All <span>11</span>','All <span>12</span>').replace('>11 projects<','>12 projects<')
 s=s.replace('morrow-press/refinement-3/','morrow-press/refinement-4/').replace('plain-brief-bookshop/refinement-16/','plain-brief-bookshop/refinement-17/')
 for a,b in [('morrow3.jpg','morrow4.jpg'),('manri19.jpg','manri21.jpg'),('stillwork52.jpg','stillwork54.jpg'),('bookshop16.jpg','bookshop17.jpg')]:s=s.replace(a,b)
 s=s.replace("Stillwork's original document images, complete manuscript and linked conversation action","Stillwork keeps a complete conversation, reply draft and linked document in one workspace")
 s=s.replace("慢日 MANRI pairs a Tainan family scene with a portrait maker and native reference-image inquiry","慢日 MANRI pairs a Tainan street photograph with an expressive portrait-studio composition")
 anchor='<article class="work-card" data-category="creative" data-search="afterimage';assert s.count(anchor)==1
 card='<article class="work-card" data-category="workspaces" data-search="留白 frame studio framing artwork materials quote portrait 裱框 報價">\n<a href="../studies/frame-studio/"><div class="work-image"><img src="assets/frame207.png" width="1440" height="900" alt="留白 Frame Studio combines original artwork, framing materials, live prices and the workshop queue" loading="lazy"></div><div class="work-caption"><h2>留白 <span class="name-latin">Frame Studio</span></h2><span>Framing workbench <b aria-hidden="true">↗</b></span></div></a>\n</article>\n'
 s=s.replace(anchor,card+anchor,1)
 soup=BeautifulSoup(s,'html.parser');node=soup.select_one('script[type="application/ld+json"]');raw=node.get_text();data=json.loads(raw);items=data['mainEntity']['itemListElement'];assert len(items)==11
 items.insert(2,{'@type':'ListItem','position':3,'name':'留白 Frame Studio','url':'https://susuky.github.io/productive-ui/studies/frame-studio/'})
 for n,item in enumerate(items,1):item['position']=n
 return s.replace(raw,json.dumps(data,ensure_ascii=False,separators=(',',':')),1)
alter('docs/work/index.html',gallery)
for rel,before,after in changes:assert(R/rel).read_text()==before,rel
for rel,before,after in changes:
 for folder,body in [('public-before',before),('public-after',after)]:
  p=E/folder/rel;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_text(body)
 (R/rel).write_text(after)
for source,dest in images:(R/dest).write_bytes((R/source).read_bytes())
receipt.write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'changedFiles':[x[0]for x in changes],'galleryCount':12,'exactBrowserImageSources':[{'source':a,'path':b,'bytes':(R/b).stat().st_size}for a,b in images],'priorReviewRegisterScoresPreserved':True,'newProductScoresAssigned':False,'readmeOriginalsRetained':True},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'updated':len(changes),'galleryProjects':12,'exactBrowserImages':len(images)}))
