"""Update current public observations; preserve every earlier sealed judgment."""
from pathlib import Path
import html,json,re,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-251'
E=R/'evidence/v08/release-checks/integration-251'
G='https://github.com/susuky/productive-ui/blob/main/'
ordinary='docs/reviews/v08/ordinary-cold-250/product-verdict-sealed.md'
actual='docs/reviews/v08/actual-cold-252/VERDICT.md'
skill='docs/reviews/v08/ordinary-cold-250/phase2-skill-verdict-sealed.md'
rows=[
 ('Training Atlas248 · cold252','81/100','No','No',actual),
 ('Kanso248 · cold252','93/100','Yes','Yes',actual),
 ('Stillwork246 · cold250','89/100','Yes','No',ordinary),
 ('頁邊246 · cold250','94/100','Yes','No',ordinary),
 ('MANRI246 · cold250','88/100','Yes','No',ordinary),
 ('Morrow246 · cold250','94/100','Yes','No',ordinary),
 ('Frame246 · cold250','95/100','Yes','No',ordinary),
 ('借物所243 · cold250','84/100','No','No',ordinary)
]
changed=[]
def write(name,text):
 p=R/name
 before=p.read_text()
 if text==before:return
 original=E/'preimages'/name
 if not original.exists():
  original.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,original)
 p.write_text(text);changed.append(name)
for name,zh in [('README.md',False),('README.zh-TW.md',True)]:
 p=R/name;s=p.read_text()
 old_line=next(line for line in s.splitlines() if line.startswith('Training Atlas241'))
 new_line=('Productive UI 的獨立 Atlas248 副本將390 ×667手機的第一個重量欄位從 y348.77 提前到 y292.95，完成操作回到既有命令列；Kanso255 的首段正文從 y232.72 提前到 y179.39。兩者使用完整原生資料進行前後比較。[Atlas 候選與原始結果](docs/reviews/v08/actual-refinement-248/HANDOFF.md) · [Kanso 獨立整合與完整重播](docs/reviews/v08/actual-integration-255/README.md) · [500組原生前後對比](https://susuky.github.io/productive-ui/cases/)。' if zh else
 'In Productive UI’s independent Atlas248 copy, the first weight field at390 ×667 moves from y348.77 to y292.95 and Finish returns to the existing command bar. Kanso255 brings the first paragraph from y232.72 to y179.39. Both use complete native input for comparison. [Atlas candidate and original results](docs/reviews/v08/actual-refinement-248/HANDOFF.md) · [Independent Kanso integration and complete replay](docs/reviews/v08/actual-integration-255/README.md) · [500 native before/after pairs](https://susuky.github.io/productive-ui/cases/).')
 s=s.replace(old_line,new_line)
 heading='| 確切受評版本 |' if zh else '| Reviewed input |'
 tail='[完整審查紀錄]' if zh else '[Complete review register]'
 start=s.index(heading);end=s.index(tail,start);old=s[start:end].strip()
 table=('| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |' if zh else '| Reviewed input | Score | Daily use | World-class decision |')+'\n|---|---:|---|---|\n'
 table+='\n'.join('| '+' | '.join(row[:4])+' |' for row in rows)
 links=('六產品 cold250' if zh else 'Six-product cold250')+']('+ordinary+') · ['+('Atlas 與 Kanso cold252' if zh else 'Atlas and Kanso cold252')+']('+actual+')'
 observations=('Cold252 在 Atlas248 重現兩次「已顯示 Saved locally，立即重整仍失去新備註」；Kanso248 完成原文、草稿、原始附件、離線與全新還原後的下一次編輯。Cold250 在借物所243 發現已歸還借用資料遺失；後續253修正另附原生重播，保留原評分。' if zh else
 'Cold252 reproduced immediate-refresh note loss twice after Atlas248 displayed Saved locally. Kanso248 completed original text, drafts, original attachments, offline work, fresh restore and the next edit. Cold250 found completed-loan loss in Borrowed243; the subsequent253 repair has its own native replay and leaves that score intact.')
 adoption=('Cold250 從普通課程報名 brief，只使用這個設計 Skill，完成兩種構圖、可用報名台與自主改進。成品93/100、日常使用通過；視覺25/30低於事前世界級門檻27/30。評審採用為主要 Skill；全面唯一採用與新手世界級判定未通過。[完整 Skill 採用判斷與九套官方比較]('+skill+')。' if zh else
 'Cold250 used this as its only design Skill to turn an ordinary course-registration brief into two compositions, a working product and autonomous refinements. The product scored93/100 and passed daily use; visual craft25/30 remained below its frozen world-class threshold27/30. The reviewer adopts it as the primary Skill; universal sole-Skill and novice world-class acceptance remain unpassed. [Complete Skill adoption decision and nine official-source comparisons]('+skill+').')
 summary='較早 cold242／244 與採用判斷' if zh else 'Earlier cold242/244 and adoption judgments'
 replacement=table+'\n\n['+links+'\n\n'+observations+'\n\n'+adoption+'\n\n<details>\n<summary>'+summary+'</summary>\n\n'+old+'\n\n</details>\n\n'
 s=s[:start]+replacement+s[end:]
 material=('[生成預覽的8組原生比較](https://susuky.github.io/productive-ui/reviews/v08/material-refinement-249/)：使用原有三筆完整資料，在320px首屏由一筆提升為三筆，並可實際選取與編輯。' if zh else '[Eight native material-preview comparisons](https://susuky.github.io/productive-ui/reviews/v08/material-refinement-249/): the same three complete records improve from one to three visible at320px, with actual selection and editing.')
 anchor='\n## 從實際使用中自主改進' if zh else '\n## Improve the product through use'
 s=s.replace(anchor,'\n'+material+'\n'+anchor)
 s=s.replace('](docs/reviews/v08/ordinary-evolution-238/HANDOFF.md)','](docs/reviews/v08/ordinary-refinement-246/HANDOFF.md)')
 write(name,s)
p=R/'docs/evidence/index.html';s=p.read_text()
old_products=re.search(r'<section id="current-products">[\s\S]*?</section>',s).group(0)
old_reviews=re.search(r'<section id="current-reviews">[\s\S]*?</section>',s).group(0)
li=[
 '<strong>Training Atlas248 independent copy</strong> — the phone weight field moves53.6px upward, Finish uses the existing command bar, desktop weight/reps fields become proportional and exercise analysis starts at recorded dates. The original40-check replay is retained; cold252 identifies immediate-Save note loss in this frozen input. <a href="../cases/?case=atlas&amp;mode=after">Six native pairs</a> · <a href="'+G+actual+'">Independent findings</a>.',
 '<strong>Kanso255 independent copy</strong> — phone writing starts53.33px earlier. The rebuilt candidate retains five captured current-source changes and passes27 native checks, including cold/offline reading, complete original files, restoration and the next edit. Both the current baseline and candidate preserve the reading position. <a href="../cases/?case=kanso&amp;mode=after">Five native pairs</a> · <a href="'+G+'docs/reviews/v08/actual-integration-255/README.md">Source and exact replay</a>.',
 '<strong>Five products246</strong> — document outline hierarchy and reply times, proportional book details, family photography, direct inquiry handoff, complete print production and quiet original filenames. The final selected runs complete37 native cases and925 checks, including74 text-enlargement trials. <a href="../reviews/v08/ordinary-refinement-246/">Eighteen native pairs</a> · <a href="'+G+'docs/reviews/v08/ordinary-refinement-246/HANDOFF.md">Complete source and original attempts</a>.',
 '<strong>Borrowed253</strong> — full original and corrected loan facts remain in existing history after return, the next edit, cold/offline work and native restoration. The original confirmed loss is retained beside51 passing lifecycle checks. <a href="../studies/borrowed-workshop/candidate-v2/">Use the ledger</a> · <a href="'+G+'docs/reviews/v08/borrowed-refinement-253/HANDOFF.md">Complete before/after and source</a>.',
 '<strong>Material249</strong> — generated previews start with the supplied records and support real selection and page-scoped editing. At320px the pickup first frame shows three complete original records instead of one; doubled text retains full phone numbers. <a href="../reviews/v08/material-refinement-249/">Eight native pairs</a> · <a href="'+G+'docs/reviews/v08/material-refinement-249/HANDOFF.md">Inputs, implementation and complete observations</a>.'
]
products='<section id="current-products"><h2>Current integrated work.</h2><p>The six-product viewer retains <strong>500 matched pairs</strong>, with11 new Atlas/Kanso pairs and every earlier view preserved. Actual-app examples are maintained as Productive UI independent copies.</p><ul>'+''.join('<li>'+x+'</li>' for x in li)+'</ul><p>The previously published f77ba28 release passed all three original workflows and matched45 website files plus five installed Skill files on direct public retrieval. <a href="'+G+'docs/reviews/v08/release-checks/integration-247/PUBLISHED.md">Published release receipt</a>.</p></section>'
s=s.replace(old_products,products+'<details><summary>Earlier integrated releases through247</summary>'+old_products.replace('id="current-products"','id="integrated-through247"')+'</details>',1)
thead='<thead><tr><th scope="col">Exact operated input</th><th scope="col">Score</th><th scope="col">Daily use</th><th scope="col">World-class</th></tr></thead>'
trs=''.join('<tr><th scope="row"><a href="'+G+row[4]+'">'+html.escape(row[0])+'</a></th>'+''.join('<td>'+v+'</td>' for v in row[1:4])+'</tr>' for row in rows)
reviews='<section id="current-reviews"><h2>Latest sealed product judgments.</h2><p>Each reviewer fixed the rubric before operating its exact frozen input. Later repairs retain those original judgments.</p><div class="ref-review-results"><table class="ref-comparison ref-current-reviews">'+thead+'<tbody>'+trs+'</tbody></table></div><p>Cold252 seals Atlas81, daily No, after twice losing a just-saved note on immediate refresh. Kanso93 passes daily use and its world-class rule through complete text, originals, drafts, cold/offline work and fresh restoration. Cold250 seals six everyday products before reading the Skill.</p><p>In its subsequent sole-Skill build, cold250 produces a93/100 course-registration desk and independently improves the phone layout and enlarged forms. Primary adoption and autonomous improvement pass; visual25/30 is below its27/30 world-class threshold, so universal sole adoption and novice world-class acceptance remain unpassed.</p><p><a href="'+G+skill+'">Sealed ordinary-build and Skill verdict</a> · <a href="'+G+'docs/reviews/v08/ordinary-cold-250/phase2-official-comparison.md">Nine official-source comparisons</a></p></section>'
s=s.replace(old_reviews,reviews+'<details><summary>Earlier cold242/244 judgments</summary>'+old_reviews.replace('id="current-reviews"','id="reviews-242-244"')+'</details>',1)
match=re.search(r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)',s)
schema=json.loads(match.group(2))
for name in [ordinary,actual,skill,'docs/reviews/v08/material-refinement-249/HANDOFF.md','docs/reviews/v08/actual-integration-255/README.md','docs/reviews/v08/borrowed-refinement-253/HANDOFF.md']:
 url=G+name
 if url not in schema['citation']:schema['citation'].append(url)
s=s[:match.start(2)]+json.dumps(schema,ensure_ascii=False,separators=(',',':'))+s[match.end(2):]
write('docs/evidence/index.html',s)
p=R/'docs/llms.txt';s=p.read_text()
addition='''## Current independent observations250–255

- [Cold250 product judgments]('''+G+ordinary+'''): exact246 Stillwork/Bookshop/MANRI/Morrow/Frame score89/94/88/94/95; Borrowed243 scores84. Five daily Yes; Borrowed daily No. All six world-class No under this frozen rubric.
- [Cold252 product judgments]('''+G+actual+'''): Atlas248 scores81, daily/world-class No after twice losing a note immediately after Saved locally and refresh. Kanso248 scores93, daily/world-class Yes.
- [Cold250 sole-Skill build]('''+G+skill+'''): an ordinary course-registration brief produces a93/100 working product, primary adoption and autonomous improvement Yes; visual25/30 remains below its27/30 world-class threshold. Universal sole adoption and novice world-class acceptance No.
- [Material249 native comparisons](https://susuky.github.io/productive-ui/reviews/v08/material-refinement-249/): eight original pairs, real record selection/editing, three complete pickup records visible at320px, full phone numbers at doubled text.
- [Independent actual-product comparisons](https://susuky.github.io/productive-ui/cases/): 500 retained pairs. Atlas248 uses proportional fields; Kanso255 starts phone text53.33px earlier and passes27 complete native checks.
- [Borrowed253 repair]('''+G+'''docs/reviews/v08/borrowed-refinement-253/HANDOFF.md): complete original and corrected loan history survives return and subsequent edits;51 native checks pass. The old cold250 score remains attached to243.

'''
anchor='## ';pos=s.find(anchor,s.find('\n')+1)
assert pos>=0
s=s[:pos]+addition+s[pos:]
write('docs/llms.txt',s)
p=R/'docs/reviews/v08/README.md';s=p.read_text();first=s.index('\n')
entry='''

## Latest integrated candidates and sealed reviews250–255

- [Cold250 six-product judgment](ordinary-cold-250/product-verdict-sealed.md):89/94/88/94/95/84; five daily Yes, all six world-class No under its frozen rubric.
- [Cold250 sole-Skill ordinary build](ordinary-cold-250/phase2-skill-verdict-sealed.md):93/100; primary adoption and autonomous improvement Yes, universal sole adoption and novice world-class No.
- [Cold252 independent actual-product judgment](actual-cold-252/VERDICT.md): Atlas24881 daily/world-class No; Kanso24893 daily/world-class Yes.
- [Material249 native comparisons](material-refinement-249/): eight original pairs and complete supplied records.
- [Independent Kanso255 integration](actual-integration-255/README.md): current-source baseline/candidate27 checks each and phone writing53.33px earlier.
- [Borrowed253 completed-loan repair](borrowed-refinement-253/HANDOFF.md): original loss retained and51 complete native checks.
- [Independent-copy scope correction](release-checks/integration-251/SCOPE-CORRECTION.md).

'''
s=s[:first+1]+entry+s[first+1:];write('docs/reviews/v08/README.md',s)
(E/'public-status-update.json').write_text(json.dumps({'complete':True,'changedFiles':changed,'latestSealedReviews':[250,252],'currentPairs':500,'earlierJudgmentsRetained':True},indent=2)+'\n')
print(json.dumps({'complete':True,'changedFiles':changed,'retainedOldJudgments':True}))
