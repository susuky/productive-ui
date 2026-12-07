from pathlib import Path
from datetime import datetime,timezone
import json,re,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-190'
E=R/'evidence/v08/release-checks/integration-190/public197'
G='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'
E.mkdir(parents=True,exist_ok=True)
before={};after={}
def save(path,new):
 p=R/path;old=p.read_text()
 assert old!=new,path
 assert path not in before,path
 before[path]=old;after[path]=new
def once(text,old,new):
 assert text.count(old)==1,(old[:100],text.count(old))
 return text.replace(old,new,1)
score_en='Cold 197 independently scores these exact builds 91 / 95 / 94; all pass its daily-use rule, and Book 16 and MANRI 19 pass its preregistered world-class rule.'
score_zh='獨立 cold 197 對這三個確切版本評為 91／95／94；全數通過日常使用門檻，頁邊 16 與 MANRI 19 通過該審查預先登記的世界級門檻。'
for path,prefix,zh in [('README.md','docs/reviews/v08/',False),('README.zh-TW.md','docs/reviews/v08/',True),('docs/reviews/v08/README.md','',False)]:
 text=(R/path).read_text()
 if zh:
  text=once(text,'這三個版本尚無新的獨立評分。',score_zh+' [封存評分]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md)。')
  needle='| [Atlas 2_eg／cold 189]'
  rows='| [Stillwork 52／cold 197]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md) | 91/100 | 日常 Yes；World-class No。Tab 順序與初始畫面 craft 仍有具體改善項目。 |\n| [頁邊 16／cold 197]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md) | 95/100 | 日常 Yes；World-class Yes。完整原生轉移、原圖、離線 ZIP 與再次編輯通過。 |\n| [MANRI 19／cold 197]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md) | 94/100 | 日常 Yes；World-class Yes。原生 Undo 對六字元連續輸入分成六次，列為 P2。 |\n'
  adoption='[Cold 197 套件審查]('+prefix+'ordinary-cold-197/phase2-skill-scope.md) 支持 Productive UI 成為這類 web 產品的唯一日常 UI/UX 入口，並讓九份重疊指令套件退出日常自動載入；按任務保留官方資料與工具入口。完整功能覆蓋、新 brief 的首次自主交付與成熟產品的自主改進，各自列出尚待實測的工作。UI 評分在閱讀 Skill 與九個官方來源之前封存。\n\n'
  text=once(text,'新的 [cold189 套件審查]',adoption+'先前 [cold189 套件審查]')
  morrow='| Morrow refinement 3 | 自有 SVG 可從既有 Artwork 列直接加入。取消保留整個 workspace；聯絡資訊修改保留原稿關聯。完整 16,465-byte workspace 含六件工作、兩筆待存修改及六份 SVG，通過原生移轉與整個 Chrome 關閉後離線重開。 | [操作成品](https://susuky.github.io/productive-ui/studies/morrow-press/refinement-3/) · [完整修正與原稿證據]('+prefix+'morrow-evolution-195/final-report.md) |\n'
 else:
  text=once(text,'These builds have no new independent review grade.',score_en+' [Sealed review]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md).')
  needle='| [Atlas 2_eg / cold 189]'
  rows='| [Stillwork 52 / cold 197]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md) | 91/100 | Daily Yes; world-class No. Tab order and cold-start visual craft remain actionable findings. |\n| [Book 16 / cold 197]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md) | 95/100 | Daily Yes; world-class Yes. Complete native transfer, original media, offline ZIP and next editing pass. |\n| [MANRI 19 / cold 197]('+prefix+'ordinary-cold-197/phase1-ui-sealed.md) | 94/100 | Daily Yes; world-class Yes. Six-character native Undo takes six actions, recorded as P2. |\n'
  adoption='The [cold 197 package review]('+prefix+'ordinary-cold-197/phase2-skill-scope.md) accepts Productive UI as the sole daily UI/UX entry for the operated web-product class, with nine overlapping instruction packages removed from routine automatic context and primary tools consulted on demand. It lists separate remaining trials for complete feature coverage, first autonomous delivery from a new brief and further evolution of a mature product. UI scores were sealed before the reviewer read the Skill and nine official projects.\n\n'
  text=once(text,'The fresh [cold189 package review]',adoption+'The earlier [cold189 package review]')
  morrow='| Morrow refinement 3 | Original SVG intake shares the existing Artwork row. Cancel preserves the entire workspace; contact editing retains the art reference. A complete 16,465-byte workspace with six jobs, two pending records and six SVGs passes native transfer and whole-Chrome cold offline reopening. | [Operate the product](https://susuky.github.io/productive-ui/studies/morrow-press/refinement-3/) · [Complete repair and original-art evidence]('+prefix+'morrow-evolution-195/final-report.md) |\n'
 text=once(text,needle,rows+needle)
 match=re.search(r'^\| Stillwork 52[^\n]*\n',text,re.M);assert match,path
 text=text[:match.end()]+morrow+text[match.end():]
 if path.endswith('v08/README.md'):
  text=once(text,'## Current integrated entries and sealed 161 / 169 / 180 judgments','## Current integrated entries and sealed judgments')
 text=text.replace('First impression88','First impression 88').replace('第一眼88','第一眼 88').replace('operated Atlas87 result','operated 87-point Atlas result').replace('實測 Atlas87','實測 Atlas 87 分')
 save(path,text)
html_rows=''.join('<tr><th scope="row"><a href="'+G+'ordinary-cold-197/phase1-ui-sealed.md">'+label+'</a></th><td>'+score+'/100</td><td>'+judgment+'</td></tr>' for label,score,judgment in [('Stillwork 52 · cold 197','91','Daily: Yes<br>World-class: No<br>Tab order and initial visual craft remain actionable.'),('Book 16 · cold 197','95','Daily: Yes<br>World-class: Yes'),('MANRI 19 · cold 197','94','Daily: Yes<br>World-class: Yes<br>Native Undo grouping remains P2.')])
html_adoption='<p>The <a href="'+G+'ordinary-cold-197/phase2-skill-scope.md">cold 197 package review</a> accepts Productive UI as the sole daily UI/UX entry for these web products and supports removing nine overlapping instruction packages from routine context, with primary tools consulted on demand. Its UI scores were sealed before reading the Skill and nine official projects. Further first-delivery and mature-product evolution trials are explicit in the report.</p>'
morrow_li='<li><strong>Morrow refinement 3</strong> — original SVG intake in the existing Artwork row, preserved references during contact edits and explicit recovery of the original failed files. The complete 16,465-byte workspace retains six jobs, two pending records and six SVGs through native transfer and whole-Chrome cold offline replay. <a href="../studies/morrow-press/refinement-3/">Operate Morrow</a> · <a href="'+G+'morrow-evolution-195/final-report.md">Original artwork and complete repair evidence</a>. This implementation has no new independent score.</li>'
for path in ['docs/compare/index.html','docs/evidence/index.html']:
 text=(R/path).read_text()
 text=once(text,'No new independent review grade is assigned to these builds.',score_en+' <a href="'+G+'ordinary-cold-197/phase1-ui-sealed.md">Sealed 197 review</a>.')
 marker='<tr><th scope="row"><a href="'+G+'atlas-cold-189/03-phase1-sealed-review.md">'
 text=once(text,marker,html_rows+marker)
 marker='<p>The <a href="'+G+'atlas-cold-189/04-phase2-adoption.md">'
 text=once(text,marker,html_adoption+marker)
 start=text.index('<section id="current-products">');stop=text.index('</ul>',start)
 text=text[:stop]+morrow_li+text[stop:]
 text=text.replace('First impression88','First impression 88').replace('operated87-point input','operated 87-point input')
 text=text.replace('the current deployed 171 build','the earlier deployed 171 build')
 m=re.search(r'<script type="application/ld\+json">(.*?)</script>',text,re.S);assert m
 data=json.loads(m.group(1))
 for rel in ['ordinary-cold-197/phase1-ui-sealed.md','ordinary-cold-197/phase2-skill-scope.md','morrow-evolution-195/final-report.md']:
  value=G+rel;assert value not in data['citation'];data['citation'].append(value)
 text=text[:m.start(1)]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+text[m.end(1):]
 save(path,text)
path='docs/llms.txt';text=(R/path).read_text()
text=once(text,'Ten working interfaces','Eleven working interfaces')
text=once(text,'## Latest sealed judgments\n','## Latest sealed judgments\n\n- [Stillwork 52 / Book 16 / MANRI 19, cold 197]('+G+'ordinary-cold-197/phase1-ui-sealed.md): Sealed 91 / 95 / 94. All daily-use gates pass; Book and MANRI pass the preregistered world-class rule. Native whole-object transfer, five complete media occurrences, Chrome 200%, actual descendant text 2× and whole-browser cold offline editing pass. Stillwork Tab order and MANRI native Undo grouping remain P2.\n')
text=once(text,'## Current deployed products\n','## Current deployed products\n\n- [Morrow refinement 3](https://susuky.github.io/productive-ui/studies/morrow-press/refinement-3/): Working original-SVG intake and contact-edit relation repair. Complete 16,465-byte native workspace: six jobs, two pending records, six original SVGs; fresh restore and whole-browser cold offline editing pass. [Complete original-art evidence]('+G+'morrow-evolution-195/final-report.md). No new independent score.\n')
for label,score in [('Current Stillwork52 native source','91'),('Current MANRI19 source','94')]:
 match=re.search(r'^- \['+re.escape(label)+r'\][^\n]*$',text,re.M);assert match
 old=match.group(0);assert old.endswith('No new independent grade.')
 text=once(text,old,old[:-len('No new independent grade.')]+score+'/100 in the exact-input cold 197 review linked below.')
marker='- [Cold189 package judgment]'
text=once(text,marker,'- [Cold 197 package judgment]('+G+'ordinary-cold-197/phase2-skill-scope.md): Accepts sole daily UI/UX entry for the operated web products and removing nine overlapping instruction packages from routine automatic context; primary tool routes remain on demand. Complete feature coverage, new-brief first delivery and further mature-product evolution have explicit remaining trials.\n'+marker)
text=text.replace('Sealed87/100, first impression88, world-classNo','Sealed 87/100, first impression 88, world-class No').replace('Sealed62.5/100, world-classNo','Sealed 62.5/100, world-class No')
save(path,text)
path='docs/work/index.html';text=(R/path).read_text()
for old,new in [('Explore ten interfaces','Explore eleven interfaces'),('All <span>10</span>','All <span>11</span>'),('>10 projects</p>','>11 projects</p>')]:text=once(text,old,new)
m=re.search(r'<script type="application/ld\+json">(.*?)</script>',text,re.S);data=json.loads(m.group(1));items=data['mainEntity']['itemListElement']
items.insert(1,{'@type':'ListItem','position':2,'name':'Morrow Press','url':'https://susuky.github.io/productive-ui/studies/morrow-press/refinement-3/'})
for position,item in enumerate(items,1):item['position']=position
assert len(items)==11
text=text[:m.start(1)]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+text[m.end(1):]
marker='<article class="work-card" data-category="creative" data-search="afterimage'
card='<article class="work-card" data-category="creative" data-search="morrow press risograph print studio production artwork svg quote">\n<a href="../studies/morrow-press/refinement-3/"><div class="work-image"><img src="assets/morrow3.jpg" width="1440" height="1000" alt="Morrow Press pairs original risograph artwork with paper, ink and live production pricing" loading="lazy"></div><div class="work-caption"><h2>Morrow Press</h2><span>Print studio <b aria-hidden="true">↗</b></span></div></a>\n</article>\n'
text=once(text,marker,card+marker);save(path,text)
patch=[]
for path in before:
 assert (R/path).read_text()==before[path],path
 for folder,text in [('preimages',before[path]),('postimages',after[path])]:
  p=E/folder/path;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_text(text)
 patch.extend(difflib.unified_diff(before[path].splitlines(True),after[path].splitlines(True),fromfile='a/'+path,tofile='b/'+path))
for path,text in after.items():(R/path).write_text(text)
asset=R/'docs/work/assets/morrow3.jpg';assert not asset.exists()
source=R/'evidence/v08/release-checks/integration-190/morrow3-gallery/default-1440.jpg'
shutil.copyfile(source,asset);assert asset.read_bytes()==source.read_bytes()
(D/'public197-and-morrow3.patch').write_text(''.join(patch))
viewed=['svg-qualified-original-filename-details-phone390.jpg','svg-control-390-true2x.jpg','svg-qualified-LF-2601-full-original-svg.jpg','svg-cold-original-workspace.jpg']
record={'at':datetime.now(timezone.utc).isoformat(),'modified':list(after),'added':[str(asset.relative_to(R))],'scores':{'source':'ordinary-cold-197/phase1-ui-sealed.md','Stillwork52':91,'Book16':95,'MANRI19':94},'priorSealedScoresAndSourceLinksRetained':True,'morrow3HasNewReviewScore':False,'rootPersonallyViewed195Screens':viewed,'rootPersonallyViewedDefaultMorrow3':[1440,390],'gallerySourceBytesEqual':True}
(E/'publication.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record,ensure_ascii=False),flush=True)
