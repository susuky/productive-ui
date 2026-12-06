from pathlib import Path
from datetime import datetime,timezone
import re,json
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-91'
snapshots=[]
def update(rel,fn):
 p=R/rel;before=p.read_text();after=fn(before)
 if after!=before:
  p.write_text(after);snapshots.append({'path':rel,'before':before,'after':after})
score_en='Latest sealed product judgments: **Kanso98 96.4, Atlas93 88.5, Stillwork42 89.65, bookshop5 89.70 and MANRI8 88.40**. Kanso99 passes all five preregistered operational gates and receives full marks for first impression, daily workflow, preservation and novice autonomy. Every score stays attached to the frozen input and its own rubric. The remaining deductions direct the separately versioned improvements.'
score_zh='最新封存評分為 **Kanso98：96.4、Atlas93：88.5、Stillwork42：89.65、書店5：89.70、MANRI8：88.40**。Kanso99 通過五個事前宣告的操作門檻，第一眼美學、日常操作、保存移轉與新手完成度拿滿分。每個分數保留原始輸入與評分準則；具體扣分驅動另外記錄的實作改善。'
def english(s):
 s=s.replace('[Latest sealed UI observations and exact inputs](docs/reviews/v08/README.md) include Atlas78 at95, Kanso77 at89, and Stillwork41 / 頁邊4 / MANRI7 at86 /92.5 /92. Their specific deductions are retained with the completed workflows and subsequent implementations.','[Latest sealed UI observations and exact inputs](docs/reviews/v08/README.md) record Kanso98 at96.4, Atlas93 at88.5, and Stillwork42 / 頁邊5 / MANRI8 at89.65 /89.70 /88.40. All completed workflows, original deductions and subsequent implementations remain available.')
 s=s.replace('| Training Atlas | Evolution67 is deployed: four daily destinations, full session/meal writing with Save in reach, complete enlarged dates and truthful pending state. Actual integration passes 90 affected tests. | [Matched views, complete native data and deployment](docs/cases/products/atlas/v08/iteration-67/README.md) |','| Training Atlas | Evolution96 is deployed: a clear daily training action, readable journal entry and native RPE selector, complete strength values and a training heading that stays readable at2× text. The narrow heading is224→56px high. | [Matched views, native actions and deployment](docs/cases/products/atlas/v08/iteration-96/README.md) |')
 s=s.replace('| Kanso | Evolution68 is deployed: earlier prose, a readable notebook index and direct tag editing. On a short phone with 2× text, visible editor height grows 62%; complete native work survives offline restart and transfer. | [Matched views, failures and deployment](docs/cases/products/kanso/v08/iteration-68/README.md) |','| Kanso | Evolution98 is deployed: a continuous note index, complete document identity at2× text, top-level creation from the Notebook section, reliable editing and native data continuity. Fresh cold99 preserves all four complete notes, relationships, versions and the attachment through offline restart and transfer. | [Matched views, native records and deployment](docs/cases/products/kanso/v08/iteration-98/README.md) |')
 s=s.replace('Six-product catalogue: 419 paired views','Six-product catalogue: 428 paired views')
 s=re.sub(r'Latest sealed product judgments:.*?(?=\n\n)',score_en,s,count=1)
 return s
def chinese(s):
 s=s.replace('| Training Atlas | Evolution67 已上線：四個日常入口、完整訓練與餐點備註、可直接按到的儲存、放大後仍完整的日期，以及符合實際紀錄的儲存狀態。整合後 90 項受影響測試通過。 | [前後對比、完整原始資料與部署](docs/cases/products/atlas/v08/iteration-67/README.md) |','| Training Atlas | Evolution96 已上線：明確的今日訓練入口、可讀日記與原生 RPE、完整力量數值、兩倍字體下仍清楚的訓練標題。窄螢幕標題高度由224降至56px。 | [前後對比、原生操作與部署](docs/cases/products/atlas/v08/iteration-96/README.md) |')
 s=s.replace('| Kanso | Evolution68 已上線：正文提早出現、筆記本索引更清楚、標籤可直接編輯。短手機兩倍字體下，可見編輯區增加 62%；完整內容通過離線重開與原生移轉。 | [前後對比、原始失敗與部署](docs/cases/products/kanso/v08/iteration-68/README.md) |','| Kanso | Evolution98 已上線：連續筆記索引、兩倍字體下完整文件標題、筆記本區直接建立最上層項目、完整編輯與保存。Fresh cold99 的四篇全文、關聯、版本與附件通過整個瀏覽器離線重開及原生移轉。 | [前後對比、原生資料與部署](docs/cases/products/kanso/v08/iteration-98/README.md) |')
 s=s.replace('六個產品、419 組前後對比','六個產品、428 組前後對比')
 s=re.sub(r'最新封存評分為 .*?(?=\n\n)',score_zh,s,count=1)
 return s
update('README.md',english);update('README.zh-TW.md',chinese)
table='''| Frozen input actually operated | Score | Daily adoption | World-class under its declared rubric |
| --- | ---: | --- | --- |
| [Kanso actual integrated98](kanso-cold-99/phase1.md) | 96.4/100 | Yes | Yes |
| [Training Atlas actual integrated93](atlas-cold-94/phase1-review.md) | 88.5/100 | Yes | No |
| [Stillwork42](ordinary-cold-95/phase1.md) | 89.65/100 | Yes | No |
| [頁邊 bookshop5](ordinary-cold-95/phase1.md) | 89.70/100 | Yes | No |
| [MANRI8](ordinary-cold-95/phase1.md) | 88.40/100 | Yes | No |'''
section='''## Latest sealed UI observations: Kanso99, Atlas94 and ordinary95

'''+table+'''

Each reviewer began without conversation history, fixed its rubric and operated the frozen UI before reading the skill, competitors or earlier judgments. Kanso99 gives full marks to first impression, daily workflow, preservation and novice autonomy. Its remaining deductions concern the distribution of note actions and an enlarged overview excerpt. The complete original score remains96.4.

Kanso99 preserves four complete notes, their IDs, ordering, native relationship, four document binaries, five version binaries and the original attachment through a fresh workspace and whole-browser offline restart. Atlas94 preserves16 complete records and1091 payload leaves through native transfer, with destination-owner remapping. Ordinary95 preserves all original multilingual content, relationships, exports and photography references across fresh import and whole-browser offline use.

The preceding [Kanso92 review](kanso-cold-92/phase1.md) scores build89 at97 and its [package judgment](kanso-cold-92/phase2.md) chooses Productive UI as the sole daily UI/UX skill, accepting ordinary-brief world-class results and autonomous improvement. [Atlas87](atlas-cold-87/phase1-score.md) scores build85 at93 and also accepts daily sole-skill adoption. [Atlas94](atlas-cold-94/phase2-review.md) and [ordinary95](ordinary-cold-95/phase2.md) choose it as their default daily workflow while retaining selected specialist installations. Their exact reasons and evidence scopes remain in their reports.

[Atlas96](atlas-evolution-96/README.md) fixes the two layout deductions from94 and is deployed. [Kanso98](kanso-evolution-98/README.md) fixes the two deductions from92 and is deployed. [Ordinary90](ordinary-evolution-90/README.md) retains the complete source and matched checks for the three inputs operated by95. The fresh Atlas100 review and ordinary101 changes have their own records as they are completed.

The current six-product catalogue contains **428 paired views**, including matched native controls, normal desktop composition, enlarged-text states and the original alternatives. [Operate the catalogue](../../cases/).

'''
def register(s):
 assert '## Latest sealed UI observations: Atlas82, Kanso83 and ordinary88' in s
 s=s.replace('## Latest sealed UI observations: Atlas82, Kanso83 and ordinary88','## Earlier sealed UI observations: Atlas82, Kanso83 and ordinary88',1)
 s=s.replace('# v0.8 review and iteration record\n\n','# v0.8 review and iteration record\n\n'+section,1)
 s=s.replace('[Current case catalogue](../../cases/): **399 paired views**','[Catalogue at this checkpoint](../../cases/): **399 paired views**',1)
 return s
update('docs/reviews/v08/README.md',register)
rows=[
 ('kanso-cold-99/phase1.md','Kanso actual integrated98','96.4','Yes'),
 ('atlas-cold-94/phase1-review.md','Training Atlas actual integrated93','88.5','No'),
 ('ordinary-cold-95/phase1.md','Stillwork42','89.65','No'),
 ('ordinary-cold-95/phase1.md','頁邊 bookshop5','89.70','No'),
 ('ordinary-cold-95/phase1.md','MANRI8','88.40','No')]
body='<section><h2>Latest operated product reviews.</h2><p>Fresh reviewers sealed these UI judgments before reading the skill, prior reports or competitors. Every score belongs to the exact operated input and its preregistered rubric.</p><div class="table-wrap"><table><thead><tr><th>Frozen input</th><th>Score</th><th>Daily adoption</th><th>World-class</th></tr></thead><tbody>'+''.join(f'<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/{path}">{label}</a></td><td>{score}</td><td>Yes</td><td>{world}</td></tr>' for path,label,score,world in rows)+'</tbody></table></div><p>Kanso99 preserves four full notes, native relationships, versions and attachment bytes through fresh transfer and whole-browser offline use. It gives first impression, daily workflow, preservation and novice autonomy full marks. Atlas94 preserves16 native records and1091 payload leaves; ordinary95 completes native transfer, whole-browser offline use and full multilingual editing in all three products.</p><p>Kanso92 and Atlas87 accept Productive UI as the sole daily design workflow. Atlas94 and ordinary95 choose it as the default and retain selected specialist installations. Their independent judgments, original deductions and exact scope remain in the review register. The current gallery presents the separately versioned implementations.</p><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md">Full review register</a> · <a href="../cases/">428 matched real-product views</a> · <a href="../work/">Explore the working examples</a></p></section>'
def compare(s):
 start=s.index('<section><h2>Latest operated product reviews.</h2>');end=s.index('</section>',start)+len('</section>')
 s=s[:start]+body+s[end:]
 s=re.sub(r'"dateModified":"[^"]+"','"dateModified":"'+datetime.now(timezone.utc).isoformat()+'"',s,count=1)
 return s
update('docs/compare/index.html',compare)
def discoverability(s):
 start=s.index('## Current implementation and observed search outcome');end=s.index('## Earlier case and product checkpoint',start)
 current='''## Current implementation and observed search outcome

The current catalogue contains **428 matched views**. The maintained sitemap contains **21 canonical routes**. The working gallery opens ten interfaces; the cases provide readable initial HTML, current source reports and full native preservation evidence. Actual Atlas96 and Kanso98 frontends are deployed in the daily products.

A real Google browser observation for the unquoted query **productive-ui**, with English interface and Taiwan query settings, completed at **2026-12-06T17:18:50.019Z**. It exposed eight organic text results. The first was Behance; neither the Productive UI website nor its GitHub repository appeared in those eight results. [Ordered direct observation](../../evidence/v08/release-checks/integration-91/google-ui-observation.json). The organic-position-one criterion remains unmet.

The published21-route response observation and the same12-page bounded crawl are retained in [AI Discoverability publication91](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/publication-91). They record actual HTTP, canonical, metadata, initial text, structured data and index directives. The original bounded scope and all unvisited URLs remain explicit.

The extracted [AI Discoverability skill repository](https://github.com/susuky/ai-discoverability) includes the audit CLI, primary-source guidance, fixed-query measurement, IndexNow submission and reproducible before/after examples. Its19 meaningful regression tests pass. Earlier access challenges and provider receipts remain in their original records below.

'''
 return s[:start]+current+s[end:]
update('docs/discoverability/README.md',discoverability)
(E/'public-notes-before-after.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':snapshots},ensure_ascii=False,indent=2)+'\n')
print('PUBLIC_NOTES_UPDATED',[x['path'] for x in snapshots])
