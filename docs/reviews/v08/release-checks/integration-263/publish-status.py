from pathlib import Path
import re,json,html
from bs4 import BeautifulSoup
repo=Path('/home/nvidia/ping/productive-ui');D=repo/'docs/reviews/v08/release-checks/integration-263';E=repo/'evidence/v08/release-checks/integration-263'
rows=[
('Training Atlas257 · cold258','93','Yes','No','actual-cold-258/REVIEW.md'),
('Kanso255 · cold258','95.5','Yes','Yes','actual-cold-258/REVIEW.md'),
('Stillwork254 · cold260','96','Yes','Yes','ordinary-cold-260/product-review.md'),
('頁邊246 · cold260','97','Yes','Yes','ordinary-cold-260/product-review.md'),
('MANRI254 · cold260','97','Yes','Yes','ordinary-cold-260/product-review.md'),
('Morrow254 · cold260','95','Yes','No','ordinary-cold-260/product-review.md'),
('Frame246 · cold260','97','Yes','Yes','ordinary-cold-260/product-review.md'),
('借物所256 · cold260','96','Yes','Yes','ordinary-cold-260/product-review.md')]
base='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'
web='https://susuky.github.io/productive-ui/reviews/v08/'
owned=['README.md','README.zh-TW.md','docs/evidence/index.html','docs/reviews/v08/README.md','docs/llms.txt']
for name in owned:
    p=E/'before-status'/name;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_bytes((repo/name).read_bytes())
table=lambda heads:'| '+' | '.join(heads)+' |\n|---|---:|---|---|\n'+''.join('| '+n+' | '+score+'/100 | '+daily+' | '+world+' |\n' for n,score,daily,world,_ in rows)
english="""The latest sealed reviews operated eight exact inputs with complete native records, originals, cold/offline continuation and fresh restoration. Every app passes daily use; six pass their reviewer's world-class rule.

"""+table(['Exact reviewed input','Score','Daily use','World-class decision'])+"""
[Six-product cold260](docs/reviews/v08/ordinary-cold-260/product-review.md) · [Atlas and Kanso cold258](docs/reviews/v08/actual-cold-258/REVIEW.md)

The Atlas deductions concern attachment discovery and the wide exercise arrangement. Morrow's deduction identifies a fixed-colour original incorrectly described using selected print inks; [refinement265](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-265/) repairs that description and phone title wrapping with six native pairs. The score remains attached to the earlier input.

A separate novice built a complete pet-studio app using frozen Skill259, then sealed85.7/100 and primary adoption Yes, exclusive adoption No. An additional reviewer independently operated the same frozen app and sealed95/100, daily Yes and world-class No. These are different frozen rubrics applied to the same product; actual completed pickup and phone orientation are concrete remaining findings. [Novice run261](docs/reviews/v08/skill-cold-261/REPORT.md) · [Independent app review266](docs/reviews/v08/novice-adoption-cold-266/app-review.md).

[Working refinement268](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/) follows those findings: the same twelve-field intake supplies a one-field routine correction, completed visits expose actual pickup, and a full cold return restores the same selected record, query and520px reading position. Nine original pairs, complete native transfers and four200%text cases are retained. The shipping Skill now composes this recurring working slice before expanding intake and overview. Its next independent assessment is separate from the sealed261/266 scores.

"""
chinese="""最新封存審查操作八個明確版本，使用完整原生資料、原始附件、關閉重開、離線與全新還原。八個產品均通過日常使用；六個通過各自評審預先訂定的世界級標準。

"""+table(['確切受評版本','分數','願意日用','世界級判定'])+"""
[六產品 cold260](docs/reviews/v08/ordinary-cold-260/product-review.md) · [Atlas 與 Kanso cold258](docs/reviews/v08/actual-cold-258/REVIEW.md)

Atlas 的具體扣分是附件入口與桌面動作配置。Morrow 的扣分指出固定色彩原稿被錯誤描述成所選油墨；[後續265](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-265/)修正描述與手機標題換行，保留六組原生對比。原始分數仍屬於受評版本。

另一位新手從普通需求、使用凍結 Skill259，完成寵物工作台並封存85.7/100，主要採用 Yes、全面唯一採用 No。額外評審獨立操作相同凍結產品，封存95/100、日用 Yes、世界級 No。兩者使用不同的事前標準；實際接回時間與手機導覽是具體剩餘問題。[新手實作261](docs/reviews/v08/skill-cold-261/REPORT.md) · [獨立產品審查266](docs/reviews/v08/novice-adoption-cold-266/app-review.md)。

[工作流程修整268](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/)依這些結果改進：沿用原本十二欄的接待表單，日常更正只呈現一個欄位；完成紀錄直接顯示實際接回；完整關閉重開保留原紀錄、搜尋與520px閱讀位置。保留九組原生對比、完整資料轉移及四組200%文字操作。出貨 Skill 現在先構圖與完成日常工作切片，再延伸接待與總覽；新版本驗收另行執行，保留261／266原評分。

"""
for name,title,body,archive in [('README.md','## Independent reviews',english,'Sealed250/252 judgments and subsequent qualifications'),('README.zh-TW.md','## 獨立審查',chinese,'封存250／252判斷與後續判讀修正')]:
    p=repo/name;s=p.read_text();start=s.index(title)+len(title);end=s.index('<details>',start);old=s[start:end].strip()
    s=s[:start]+'\n\n'+body+'<details>\n<summary>'+archive+'</summary>\n\n'+old+'\n\n</details>\n\n'+s[end:]
    # Existing product links keep their original subject; their latest refinement is linked immediately below.
    marker='## Improve the product through use' if name=='README.md' else '## 從實際使用中自主改進'
    add=("[Registration259](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-259/): six matched working-list/editor views. [Morrow265](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-265/): six original-artwork and phone-header views. [Working studio268](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/): nine views of the recurring correction, completed visit and return.\n\n" if name=='README.md' else "[報名台259](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-259/)：六組工作清單與編輯對比。[Morrow265](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-265/)：六組原稿與手機標題對比。[工作台268](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-268/)：九組日常更正、完成紀錄與返回工作對比。\n\n")
    assert s.count(marker)==1;s=s.replace(marker,add+marker)
    p.write_text(s)
p=repo/'docs/reviews/v08/README.md';s=p.read_text();s=s.replace('## Latest integrated candidates and sealed reviews250–257','## Earlier integrated candidates and sealed reviews250–257').replace('### Latest sealed judgments and exact inputs','### Earlier cold211 judgments and exact inputs')
intro="""## Sealed reviews258–266 and working refinements259/265/268

"""+table(['Exact input / review','Score','Daily use','World class'])+"""
- [Actual cold258](actual-cold-258/REVIEW.md): complete original work; Atlas attachment discovery and wide arrangement remain findings.
- [Ordinary cold260](ordinary-cold-260/product-review.md):191 native screenshots; all six complete daily work; Morrow's original-artwork description blocks its world-class decision.
- [Novice build261](skill-cold-261/REPORT.md):85.7/100; all native workflow gates pass; primary adoption Yes, exclusive adoption and novice world-class No.
- [Independent app266](novice-adoption-cold-266/app-review.md):95/100 on the same261 source under its own rubric; daily Yes, world-class No; actual pickup and phone orientation are concrete findings.
- [Registration259](skill-refinement-259/):six complete native pairs, two structural directions and the frozen source/package.
- [Morrow265](ordinary-refinement-265/):six pairs, accurate original-art description, complete original transfers and the next saved edit.
- [Working studio268](skill-refinement-268/):nine pairs; one-field correction using existing storage/drafts, actual completed pickup, restored working place, original media and four enlarged-text cases. The source and Skill workflow change have their own evidence; no new independent grade is assigned.
- [Published087 release](release-checks/integration-251/PUBLISHED.md):all three original workflows and167 direct public files plus5 installed files verified.
- [Formal-app read-only scope](release-checks/integration-251/SCOPE-CORRECTION.md).

"""
s=s.replace('# v0.8 review and iteration record\n','# v0.8 review and iteration record\n\n'+intro,1);p.write_text(s)
p=repo/'docs/llms.txt';s=p.read_text().replace('## Current independent observations250–257','## Earlier independent observations250–257')
intro="""## Sealed observations258–266 and refinements259/265/268

- [Actual cold258](%sactual-cold-258/REVIEW.md): exact Atlas25793/100, daily Yes/world-class No; exact Kanso25595.5/100, daily/world-class Yes. Full native originals, cold/offline work and fresh restoration completed.
- [Ordinary cold260](%sordinary-cold-260/product-review.md): Stillwork25496, Book24697, MANRI25497, Morrow25495, Frame24697, Borrowed25696. All six daily Yes; all except Morrow world-class Yes under its frozen rubric. Morrow's fixed-colour-original accessibility description is the material defect.
- [Novice261](%sskill-cold-261/REPORT.md): using frozen Skill259, a complete pet-studio app scores85.7 under its declared rubric; primary adoption Yes, exclusive adoption and novice world-class No.
- [Independent app266](%snovice-adoption-cold-266/app-review.md): the same261 app independently scores95 under a different rubric; daily Yes, world-class No. This is another judgment of the same source, not an improved-version score.
- [Registration259](%sskill-refinement-259/):six complete before/after pairs, with a working roster and real edit in two directions.
- [Morrow265](%sordinary-refinement-265/):six original pairs; correct original artwork/production ink semantics, whole-word320px title and complete native records.
- [Working studio268](%sskill-refinement-268/):nine native pairs; twelve-field intake supplies a focused one-field correction, a cold return retains the same record/query/520px reading position, and completed work exposes actual pickup. Four200%%text operations, native restoration, originals and next edits complete. The shipping Skill starts from this recurring working slice; its new grade is not inferred from earlier reviews.
- [Published087](%srelease-checks/integration-251/PUBLISHED.md): all three original CI workflows succeeded,167 public files and5 installed source files matched the exact release.

"""%(base,base,base,base,web,web,web,base)
pos=s.index('\n## ');s=s[:pos]+'\n\n'+intro+s[pos:]
s=s.replace('complete print production and complete quotes; refinement246','complete print production and complete quotes; refinement265')
s=s.replace('complete quotes; refinement246.','complete quotes; refinement265.')
s=s.replace('saved workspace; refinement246.','saved workspace; refinement254.')
s=s.replace('owner follow-up; refinement246.','owner follow-up; refinement254.')
s=s.replace('saved drafts; refinement243.','saved drafts; refinement256.')
s=s.replace('[Latest five-product comparison]','[Five-product refinement246 comparison]')
old='Native paired views of delivered Atlas241 and Kanso239.'
s=s.replace(old,'503 retained native pairs, including the independent Atlas257 and Kanso255 copies. Earlier deployment records remain available below.')
p.write_text(s)
p=repo/'docs/evidence/index.html';s=p.read_text();soup=BeautifulSoup(s,'html.parser');current=soup.select_one('#current-reviews');old=re.search(r'<section id="current-reviews">.*?</section>',s,re.S).group(0)
trs=''.join('<tr><th scope="row"><a href="'+base+ref+'">'+html.escape(n)+'</a></th><td>'+score+'/100</td><td>'+daily+'</td><td>'+world+'</td></tr>' for n,score,daily,world,ref in rows)
new='<section id="current-reviews"><h2>Sealed product judgments258–266.</h2><p>Each exact input has its own predeclared rubric. Eight daily-use decisions pass; six world-class decisions pass.</p><div class="ref-review-results"><table class="ref-comparison ref-current-reviews"><thead><tr><th scope="col">Exact operated input</th><th scope="col">Score</th><th scope="col">Daily use</th><th scope="col">World-class</th></tr></thead><tbody>'+trs+'</tbody></table></div><p>Novice261 scores its frozen pet-studio product85.7. A separate reviewer266 scores the same source95 under another rubric. Both retain world-class No; the original app and independent reports remain sealed. <a href="'+base+'skill-cold-261/REPORT.md">Novice run261</a> · <a href="'+base+'novice-adoption-cold-266/app-review.md">App review266</a>.</p><p>Morrow265 fixes original-artwork semantics and phone title wrapping. Working refinement268 corrects time beside its current value, identifies actual completed pickup, and restores the working record after a full close/reopen. Their native proof belongs to their new source; later independent grades are recorded separately.</p></section>'
archive=old.replace('id="current-reviews"','id="previous-reviews-250-252"').replace('Latest sealed product judgments.','Sealed judgments250/252 and later qualifications.')
assert s.count(old)==1;s=s.replace(old,new+'\n'+archive,1)
s=s.replace('<h2>Current integrated work.</h2>','<h2>Integrated work and native comparisons.</h2>',1)
marker='<section id="current-products">'
intro='<section id="working-refinements-259-268"><h2>The working record, from list to return.</h2><p><a href="../reviews/v08/skill-refinement-259/">Registration259 · six pairs</a> · <a href="../reviews/v08/ordinary-refinement-265/">Morrow265 · six pairs</a> · <a href="../reviews/v08/skill-refinement-268/">Working studio268 · nine pairs</a></p><p>The original records, full notes and native media remain in each comparison. Studio268 preserves the existing twelve-field intake and uses one field for the recurring correction. A cold return retains the same selected record, query and520px reading position. Completed work shows the actual pickup time.</p><p>The preceding087 release passed all three original workflows and matched167 public files plus5 installed Skill files. <a href="'+base+'release-checks/integration-251/PUBLISHED.md">Exact public release receipt</a>.</p></section>'
assert s.count(marker)==1;s=s.replace(marker,intro+'\n'+marker,1);p.write_text(s)
(E/'status-publication.json').write_text(json.dumps({'files':owned,'reviewRows':rows,'sealedInputs':'258/260/261/266 retained; no grade assigned to refinements259/265/268','retainedCataloguePairs':503},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'updated':owned,'sealedProductRows':len(rows),'retainedCataloguePairs':503}))
