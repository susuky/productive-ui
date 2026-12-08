from pathlib import Path
import json,re
R=Path('/home/nvidia/ping/productive-ui')
G='https://github.com/susuky/productive-ui/blob/main/'
table_en='''| Reviewed input | Score | Daily use | World-class decision |
|---|---:|---|---|
| Stillwork238 · cold242 | 89.25/100 | Yes | No |
| 頁邊233 · cold242 | 89.25/100 | Yes | No |
| MANRI238 · cold242 | 93/100 | Yes | Yes |
| Morrow238 · cold242 | 94/100 | Yes | Yes |
| Frame238 · cold242 | 97.25/100 | Yes | Yes |
| Training Atlas241 · cold244 | 8.4/10 | Yes | No |
| Kanso239 · cold244 | 8.5/10 | Conditional: long-form reading position | No |

[Five-product cold242](docs/reviews/v08/ordinary-cold-242/product-review-sealed.md) · [Atlas and Kanso cold244](docs/reviews/v08/actual-cold-244/03-sealed-final-review.md) · [Every earlier verdict](docs/reviews/v08/README.md).

Cold242 chooses Productive UI as its sole daily UI/UX Skill after operating five products and building and refining a pickup desk. Its separate [Skill assessment](docs/reviews/v08/ordinary-cold-242/skill-review-sealed.md) scores 85.75/100. The ordinary-build [cold240 assessment](docs/reviews/v08/sole-skill-cold-240/ADOPTION.md) chooses it as the primary Skill and retains four specialist packages. Both preserve their executed work, official-source comparisons and independent adoption reasons. The earlier [cold211 sole-Skill decision](docs/reviews/v08/ordinary-cold-211/phase2-report.md) remains attached to its own reviewed versions.

'''
table_zh='''| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
| Stillwork238 · cold242 | 89.25/100 | Yes | No |
| 頁邊233 · cold242 | 89.25/100 | Yes | No |
| MANRI238 · cold242 | 93/100 | Yes | Yes |
| Morrow238 · cold242 | 94/100 | Yes | Yes |
| Frame238 · cold242 | 97.25/100 | Yes | Yes |
| Training Atlas241 · cold244 | 8.4/10 | Yes | No |
| Kanso239 · cold244 | 8.5/10 | 有條件：長文閱讀位置 | No |

[五產品 cold242](docs/reviews/v08/ordinary-cold-242/product-review-sealed.md) · [Atlas 與 Kanso cold244](docs/reviews/v08/actual-cold-244/03-sealed-final-review.md) · [每份歷史判決](docs/reviews/v08/README.md)。

Cold242 親自操作五個產品，並製作及改進取書工作台後，願意把 Productive UI 作為唯一日常 UIUX Skill；其獨立 [Skill 評估](docs/reviews/v08/ordinary-cold-242/skill-review-sealed.md) 為 85.75/100。從普通需求實作借物工具的 [cold240](docs/reviews/v08/sole-skill-cold-240/ADOPTION.md) 願意採用為主要 Skill，並保留四個專項套件。兩份報告都保留實際執行、官方來源比較與各自的採用理由。較早的 [cold211 唯一 Skill 判決](docs/reviews/v08/ordinary-cold-211/phase2-report.md) 仍對應其當時受評版本。

'''
for name,zh in [('README.md',False),('README.zh-TW.md',True)]:
 p=R/name;s=p.read_text().replace('twelve working projects','thirteen working projects').replace('十二個實際作品','十三個實際作品')
 s=s.replace('docs/reviews/v08/ordinary-evolution-214/HANDOFF.md','docs/reviews/v08/ordinary-evolution-238/HANDOFF.md')
 start=s.index('| 確切受評版本 |' if zh else '| Reviewed product |')
 end=s.index('[完整審查紀錄]' if zh else '[Complete review register]',start)
 s=s[:start]+(table_zh if zh else table_en)+s[end:]
 start=s.index('Training Atlas 把' if zh else 'Training Atlas brings')
 end=s.index('\n\n',start)
 para=('Training Atlas241 讓正在記錄的組數與完整計畫各自清楚，桌面工作區從 768 px 擴為 1,101 px，新增、修正、還原與下一次保存保留原有 91 筆紀錄及三張原圖。Kanso239 讓同一桌面看到九筆完整筆記，原版為五筆；搜尋可直接開啟指定筆記。[Atlas 實際交付](docs/reviews/v08/atlas-refinement-241/RESULTS.md) · [Kanso 實際交付與原生操作](docs/reviews/v08/actual-refinement-239/RESULTS.md) · [目前前後對比](https://susuky.github.io/productive-ui/cases/)。' if zh else 'Training Atlas241 distinguishes recorded sets from the complete plan and expands the desktop workspace from 768 px to 1,101 px. Add, correction, restore and the next Save retain all 91 original records and three original images. Kanso239 shows nine complete note rows in the same desktop workspace, up from five, and search opens the selected note directly. [Actual Atlas delivery](docs/reviews/v08/atlas-refinement-241/RESULTS.md) · [Kanso delivery and native work](docs/reviews/v08/actual-refinement-239/RESULTS.md) · [Current before/after](https://susuky.github.io/productive-ui/cases/).')
 s=s[:start]+para+s[end:]
 marker='\n\n[完整作品集]' if zh else '\n\nThe [full gallery]'
 row=('\n| [借物所](https://susuky.github.io/productive-ui/studies/borrowed-workshop/candidate-v2/) | 借還社區工具、直接更正借用人與預約，接續草稿並完整還原。 | [普通需求與封存評估](docs/reviews/v08/sole-skill-cold-240/PRODUCT-SCORE.md) · [原生前後對比](https://susuky.github.io/productive-ui/reviews/v08/borrowed-evolution-243/) |' if zh else '\n| [借物所](https://susuky.github.io/productive-ui/studies/borrowed-workshop/candidate-v2/) | Lend community tools, correct existing loans and reservations, continue drafts and restore complete records. | [Ordinary brief and sealed assessment](docs/reviews/v08/sole-skill-cold-240/PRODUCT-SCORE.md) · [Native before/after](https://susuky.github.io/productive-ui/reviews/v08/borrowed-evolution-243/) |')
 assert s.count(marker)==1;s=s.replace(marker,row+marker)
 p.write_text(s)

p=R/'docs/evidence/index.html';s=p.read_text()
s=s.replace('<strong>484 matched pairs</strong>. The latest eight pairs show actual239 Training Atlas and Kanso against the same complete 231 native inputs.','<strong>489 matched pairs</strong>. Five new Atlas241 pairs retain the complete earlier Atlas239 and Kanso239 comparisons.')
old='<li><strong>Training Atlas239</strong>'
start=s.index(old);end=s.index('</li>',start)+5
s=s[:start]+'''<li><strong>Training Atlas241</strong> — the desktop recording area grows from 768 to 1,101 px while its height falls from 683.97 to 616.98 px. The complete 91 original records and three images survive added sets, correction, restore and the next Save. All 1,236 other captured source files and the running backend remain unchanged in the recorded frontend delivery. <a href="../cases/?case=atlas&amp;mode=after">Inspect five new native pairs</a> · <a href="'''+G+'''docs/reviews/v08/atlas-refinement-241/RESULTS.md">Actual frontend delivery and complete results</a>.</li>'''+s[end:]
marker='</ul>\n<p>The published 374e333 release'
addition='''<li><strong>借物所243</strong> — direct loan and reservation correction preserves native identities, dates, history and queue order. The final comparison passes 13 native checks and five additional ordinary-operation checks; the archived source replay passes the same 13 checks. <a href="../studies/borrowed-workshop/candidate-v2/">Use the community ledger</a> · <a href="../reviews/v08/borrowed-evolution-243/">Four native before-and-after pairs</a>.</li>
'''
assert s.count(marker)==1;s=s.replace(marker,addition+marker)
pattern=r'<section id="current-reviews">.*?</section>';old=re.search(pattern,s,re.S).group(0)
rows=[]
for name,score,daily,world,report in [
 ('Training Atlas241 · cold244','8.4/10','Yes','No','actual-cold-244/03-sealed-final-review.md'),
 ('Kanso239 · cold244','8.5/10','Conditional: long-form reading position','No','actual-cold-244/03-sealed-final-review.md'),
 ('Stillwork238 · cold242','89.25/100','Yes','No','ordinary-cold-242/product-review-sealed.md'),
 ('頁邊233 · cold242','89.25/100','Yes','No','ordinary-cold-242/product-review-sealed.md'),
 ('MANRI238 · cold242','93/100','Yes','Yes','ordinary-cold-242/product-review-sealed.md'),
 ('Morrow238 · cold242','94/100','Yes','Yes','ordinary-cold-242/product-review-sealed.md'),
 ('Frame238 · cold242','97.25/100','Yes','Yes','ordinary-cold-242/product-review-sealed.md')]:
 rows.append('<tr><th scope="row"><a href="'+G+'docs/reviews/v08/'+report+'">'+name+'</a></th><td>'+score+'</td><td>'+daily+'</td><td>'+world+'</td></tr>')
current='''<section id="current-reviews"><h2>Latest sealed product judgments.</h2><p>Each reviewer fixed their rubric before operating the frozen input. The scores below retain those versions and their original scales.</p><div class="ref-review-results"><table class="ref-comparison ref-current-reviews"><thead><tr><th scope="col">Exact operated input</th><th scope="col">Score</th><th scope="col">Daily use</th><th scope="col">World-class</th></tr></thead><tbody>'''+''.join(rows)+'''</tbody></table></div>
<p>Cold242 operated all five products, preserved complete native work and sealed its judgments before reading the Skill. It identified the book-cover collapse, document-outline hierarchy and remaining working-layout costs. Cold244 independently completed actual-product tasks, full browser/server reopens and a final cold reading test. Kanso retained the note and edits but lost an 874 px reading position.</p>
<p>Cold242 subsequently built and refined a pickup desk and scored the Skill 85.75/100, choosing it as the sole daily UI/UX entry. Cold240 built a community borrowing tool, scored that product 89/100 and chose Productive UI as its primary Skill while retaining four specialist packages. Both reports identify executed operations and the official-source basis of the nine-package adoption comparison.</p>
<p><a href="'''+G+'''docs/reviews/v08/ordinary-cold-242/skill-review-sealed.md">Cold242 Skill assessment and working fixture</a> · <a href="'''+G+'''docs/reviews/v08/sole-skill-cold-240/ADOPTION.md">Cold240 independent adoption decision</a></p></section>'''
s=s.replace(old,current+'<details><summary>Earlier cold236 and cold224 judgments</summary>'+old.replace('id="current-reviews"','id="previous-reviews-236-224"')+'</details>')
match=re.search(r'<script type="application/ld\+json">(.*?)</script>',s,re.S);schema=json.loads(match.group(1))
for ref in ['atlas-refinement-241/RESULTS.md','borrowed-evolution-243/HANDOFF.md','ordinary-cold-242/product-review-sealed.md','ordinary-cold-242/skill-review-sealed.md','actual-cold-244/03-sealed-final-review.md','sole-skill-cold-240/ADOPTION.md']:
 url=G+'docs/reviews/v08/'+ref
 if url not in schema['citation']:schema['citation'].append(url)
s=s[:match.start(1)]+json.dumps(schema,ensure_ascii=False,separators=(',',':'))+s[match.end(1):];p.write_text(s)

p=R/'docs/llms.txt';s=p.read_text().replace('Twelve working interfaces','Thirteen working interfaces')
start=s.index('## Working products');end=s.index('## Independent results and scope')
section='''## Working products

- [Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after): Conversations, complete documents, original materials and saved workspace; refinement238.
- [頁邊 Bookshop](https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/): Book browsing, pickup reservations using actual opening hours, and the complete portable app; date refinement233.
- [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/): Photographer inquiries, original reference images and owner follow-up; refinement238.
- [Morrow Press](https://susuky.github.io/productive-ui/studies/morrow-press/): Original artwork, print jobs, production choices and complete quotes; refinement238.
- [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/): Framing jobs, originals, dimensions, materials and quotes; refinement238.
- [借物所](https://susuky.github.io/productive-ui/studies/borrowed-workshop/candidate-v2/): Community tool loans and reservation correction with complete records, ordered queues and saved drafts; refinement243.
- [Training Atlas and Kanso](https://susuky.github.io/productive-ui/cases/): Native paired views of delivered Atlas241 and Kanso239. [Atlas delivery](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-refinement-241/RESULTS.md) and [Kanso delivery](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-239/RESULTS.md).

[Four-product238 comparison](https://susuky.github.io/productive-ui/reviews/v08/ordinary-evolution-238/) retains complete native inputs and 210 final candidate checks. [Borrowed243 comparison](https://susuky.github.io/productive-ui/reviews/v08/borrowed-evolution-243/) retains the original ordinary brief, all attempts and an archived-source replay.

'''
s=s[:start]+section+s[end:]
marker='## Independent results and scope\n\n'
latest='''- [Cold242 product judgment](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-242/product-review-sealed.md): frozen Stillwork238, Bookshop233, MANRI238, Morrow238 and Frame238 score 89.25/89.25/93/94/97.25. All five daily Yes; the last three world-class Yes under the sealed rubric.
- [Cold244 actual-product judgment](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-244/03-sealed-final-review.md): Atlas241 scores 8.4/10, daily Yes; Kanso239 scores 8.5/10, daily conditional on long-form reading-position restoration. Both world-class No.
- [Cold242 Skill judgment](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-242/skill-review-sealed.md): 85.75/100; sole daily Skill Yes after five products and an independently built pickup desk.
- [Cold240 ordinary-build judgment](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/sole-skill-cold-240/ADOPTION.md): the borrowed-tool product scored 89/100; primary Skill Yes, sole Skill No, retaining four specialist entries. The report distinguishes executed Productive UI work from official-source competitor comparisons.

### Earlier frozen versions

'''
s=s.replace(marker,marker+latest);p.write_text(s)
p=R/'docs/reviews/v08/README.md';s=p.read_text();at=s.index('\n')
new='''

## Latest sealed work and delivered refinements

- [Actual cold244](actual-cold-244/03-sealed-final-review.md): Atlas241 8.4/10, Kanso239 8.5/10, original tasks and complete cold reopens.
- [Five-product cold242](ordinary-cold-242/product-review-sealed.md): 89.25 / 89.25 / 93 / 94 / 97.25, with the original rubric and native evidence.
- [Skill cold242](ordinary-cold-242/skill-review-sealed.md): 85.75/100 and independent sole-Skill adoption.
- [Ordinary-build cold240](sole-skill-cold-240/PRODUCT-SCORE.md) and [adoption](sole-skill-cold-240/ADOPTION.md): original 89/100 product and specialist retention decisions.
- [Atlas241 actual delivery](atlas-refinement-241/RESULTS.md): complete source, native records and five new paired views.
- [Borrowed243](borrowed-evolution-243/HANDOFF.md): direct loan/queue correction, complete native continuity and public archived-source replay.
- [Catalog and material245](catalog-density-245/RESULTS.md): operational queries, actual layout selection and readable selected metadata.
'''
s=s[:at]+new+s[at:];p.write_text(s)
print(json.dumps({'updated':['README.md','README.zh-TW.md','docs/evidence/index.html','docs/llms.txt','docs/reviews/v08/README.md'],'viewerPairs':489,'workGallery':13,'sealedJudgmentsPreserved':True}))
