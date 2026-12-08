import json,re
from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-275'
E=R/'evidence/v08/release-checks/integration-275'
paths=['README.md','README.zh-TW.md','docs/evidence/index.html','docs/reviews/v08/README.md','docs/llms.txt']
for name in paths:
 p=R/name;out=E/'before-status'/name;out.parent.mkdir(parents=True,exist_ok=True)
 assert not out.exists(),str(out)+' preimage already exists'
 out.write_bytes(p.read_bytes())
rows=[
 ('Training Atlas262 · cold264','89/100','Yes','No'),
 ('Kanso262 · cold264','95/100','Yes','Yes'),
 ('Stillwork267 · cold271','90/100','Yes','No'),
 ('頁邊267 · cold271','95/100','Yes','Yes'),
 ('MANRI267 · cold271','93/100','Yes','Yes'),
 ('Frame267 · cold271','96/100','Yes','Yes'),
 ('借物所267 · cold271','91/100','Yes','No'),
 ('Morrow265 · cold271','94/100','Yes','No')]
newrows='\n'.join('| '+' | '.join(row)+' |' for row in rows)
for name,heading,oldlead,newlead,tablehead,summary in [
 ('README.md','## Independent reviews','The latest sealed reviews operated eight exact inputs with complete native records, originals, cold/offline continuation and fresh restoration. Every app passes daily use; six pass their reviewer\'s world-class rule.','Fresh264 and271 sealed their own rubrics before operating eight exact product versions. All eight earn daily adoption; four pass their reviewer\'s world-class rule. The full scores and deductions remain public. Subsequent changes receive a separate assessment.','| Exact reviewed input | Score | Daily use | World-class decision |','Earlier258/260 judgments, with their exact inputs'),
 ('README.zh-TW.md','## 獨立審查','最新封存審查操作八個明確版本，使用完整原生資料、原始附件、關閉重開、離線與全新還原。八個產品均通過日常使用；六個通過各自評審預先訂定的世界級標準。','全新264與271評審先封存各自標準，再操作八個明確產品版本。八個均獲得日常採用，四個通過各自的世界級門檻；完整分數與扣分都公開保留，後續修改另行接受評審。','| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |','較早258／260判斷及其確切受評版本')]:
 p=R/name;t=p.read_text();assert t.count(oldlead)==1
 start=t.index(oldlead);end=t.index('\n',t.index('| 借物所256 · cold260',start))+1
 old=t[start:end].replace('The latest sealed reviews','The earlier258/260 reviews').replace('最新封存審查','較早258／260審查')
 sources=('[Atlas/Kanso264: complete verdict](docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md) · [Six products271: complete verdict](docs/reviews/v08/ordinary-cold-271/PRODUCT-VERDICT.md).' if name=='README.md' else '[Atlas／Kanso264完整判定](docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md) · [六產品271完整判定](docs/reviews/v08/ordinary-cold-271/PRODUCT-VERDICT.md)。')
 findings=('Atlas264 identifies an edited planned set becoming recorded and an unfinished61kg input returning as60kg after fresh transfer.271 identifies raw Markdown mode cost in Stillwork,19 forward Tab stops from MANRI notes to Save, buried current-loan notes in Borrowed and a hidden Morrow job title at200% text. Full original records, media and initial operator/download failures remain in the reports.' if name=='README.md' else 'Atlas264指出修改中的計畫組數被記為完成，以及未送出的61kg輸入在全新移轉後回到60kg。271指出Stillwork的Markdown模式切換成本、慢日從備註到儲存需要19次向前Tab、借物所當次備註藏在歷史，以及Morrow在200%文字時隱藏案件標題。完整原始資料、媒體與初期操作／下載失敗均保留在報告中。')
 block=newlead+'\n\n'+tablehead+'\n|---|---:|---|---|\n'+newrows+'\n\n'+sources+'\n\n'+findings+'\n\n<details>\n<summary>'+summary+'</summary>\n\n'+old+'\n</details>\n'
 t=t[:start]+block+t[end:]
 if name=='README.md':
  t=t.replace('New264/271 reviews of262/267 are in progress; these implementations have no new independent score yet.','Fresh264/271 now seal the scores above against their exact262/267/265 inputs.')
  marker='## Improve the product through use'
  capability='[Source audit and publication272](https://susuky.github.io/productive-ui/reviews/v08/capability-refinement-272/): four native pairs, maintained Impeccable source-audit commands, real hook-protocol execution and a Diagram Design MCP check/render/export route. The complete repair-note text survives; all twelve diagram labels fit after the original native overflow is repaired. The Skill loads these two routes only when the work calls for them.\n\n[Deliver the actual update](https://susuky.github.io/productive-ui/reviews/v08/release-checks/integration-275/cache-upgrade/): three existing-browser failures and fixes. A newly installed service worker had reused old HTTP-cached files in Bookshop, MANRI and Morrow. The corrected installation loads current source; complete work survives the update and offline return.\n\n'
  old_start=t.index('[Refinement246 before/after]');old_end=t.index('[Atlas and Kanso262]',old_start)
  earlier=t[old_start:old_end].strip();t=t[:old_start]+t[old_end:]
  t=t.replace(marker,capability+'<details>\n<summary>Earlier native refinements and their original evidence</summary>\n\n'+earlier+'\n\n</details>\n\n'+marker,1)
 else:
  t=t.replace('262/267正在接受新的264/271獨立評審，目前未替新版指派分數。','全新264／271已針對明確262／267／265輸入封存上表分數。')
  t=t.replace('[最新原生對比]','[246原生對比]').replace('[最新原生前後對比]','[246原生前後對比]')
  marker='## 從實際使用中自主改進'
  capability='[來源檢查與出版272](https://susuky.github.io/productive-ui/reviews/v08/capability-refinement-272/)：四組原生對照，實際執行持續維護的Impeccable來源檢查、hook協定，以及Diagram Design MCP檢查／繪製／匯出。完整維修備註保留；修復原生溢出後，圖中十二個標籤皆完整容納。Skill只在任務需要時載入這兩條路徑。\n\n[真正收到新版介面](https://susuky.github.io/productive-ui/reviews/v08/release-checks/integration-275/cache-upgrade/)：三個既有瀏覽器更新失敗與修正。頁邊、慢日與Morrow的新Service Worker曾把HTTP快取中的舊程式放進新快取；修正後會取得當前程式，完整工作也通過更新與離線返回。\n\n'
  # Keep the original historical paragraphs verbatim inside an explicit history section.
  marker246='https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-246/'
  position=t.find(marker246);old_start=t.rfind('\n\n',0,position)+2;old_end=t.index('[Atlas 與 Kanso262]',position)
  assert position>=0 and old_start<old_end
  earlier=t[old_start:old_end].strip();t=t[:old_start]+t[old_end:]
  t=t.replace(marker,capability+'<details>\n<summary>較早原生改進與原始證據</summary>\n\n'+earlier+'\n\n</details>\n\n'+marker,1)
 p.write_text(t)
register=R/'docs/reviews/v08/README.md';t=register.read_text();first=t.split('\n',1)[0]
block="""## Sealed264/271 and capability272

- [Atlas/Kanso264](actual-cold-264/PRODUCT-VERDICT.md):89/95, daily adoption Yes/Yes, world-class No/Yes. Edited planned-set and pending-weight transfer findings are retained with complete native backups.
- [Six-product271](ordinary-cold-271/PRODUCT-VERDICT.md):Stillwork90, Bookshop95, MANRI93, Frame96, Borrowed91, Morrow94. All daily Yes; Bookshop, MANRI and Frame world-class Yes. Complete records, originals, cold/offline operation and fresh next saves are preserved.
- [Capability272 native comparisons](capability-refinement-272/):three matched source-audit pairs and one original/fixed diagram pair. Original overflow and failed commands remain; maintained external CLIs/MCP engines run through two on-demand references.
- [Existing-browser cache update](release-checks/integration-275/cache-upgrade/):three exact failures and native fixes; full business data survives current-code delivery and offline reopening.
- [Published273](release-checks/integration-273/PUBLISHED.md):exact d9edd28ca5b9a67e72d7fa69718dd1b480b5f0a8, three original workflows green,443 public files and57 installed files matched.
- Candidate Skill275 contains59 install files:272 plus the frontend guidance derived from the actual existing-browser cache failures. No new executable is introduced.

"""
t=t.replace(first+'\n',first+'\n\n'+block,1)
t=t.replace('Fresh264 operates frozen262; fresh271 operates frozen267 and Morrow265. Their independent scores are not assigned by this integration.','Fresh264 and271 completed their reviews of these exact sources; full sealed results are linked above.')
register.write_text(t)
p=R/'docs/llms.txt';t=p.read_text();marker='## Integrated work262/267'
block="""## Sealed independent reviews264/271 and routes272/275

- [Atlas and Kanso264](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md):frozen262 receives89/95; both daily adoption Yes; world-class No/Yes. Complete native evidence includes planned-versus-recorded set semantics and pending61kg transfer.
- [Six ordinary products271](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-271/PRODUCT-VERDICT.md):Stillwork26790, Bookshop26795, MANRI26793, Frame26796, Borrowed26791, Morrow26594. All daily Yes; Bookshop, MANRI, Frame world-class Yes. Scores retain each operator's frozen rubric.
- [Source audit and publication272](https://susuky.github.io/productive-ui/reviews/v08/capability-refinement-272/):four native pairs. External maintained Impeccable CLI/hooks and Diagram Design MCP/CLI execute real source, check, render and export operations. Exact original findings and corrections remain. The PDF is checked by metadata/text; no native PDF paint inspection is claimed.
- [Existing-browser cache delivery275](https://susuky.github.io/productive-ui/reviews/v08/release-checks/integration-275/cache-upgrade/):three native old-code/new-worker reproductions under the published ten-minute HTTP cache policy. Existing precache requests use cache reload; complete work survives actual current-code execution and offline return.
- [Published273](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-273/PUBLISHED.md):all three original CI workflows passed;443 public files and57 installed Skill files matched exact d9edd28ca5b9a67e72d7fa69718dd1b480b5f0a8 after original Pages transforms.
- Candidate275 has59 install files;272 adds two on-demand route references, and275 adds frontend guidance from actual HTTP-cache delivery failures. Product judgments precede Skill/alternative research.

"""
assert t.count(marker)==1;t=t.replace(marker,block+marker,1).replace('New264/271 reviews operate262/267 and Morrow265. No new independent score is assigned yet.','Fresh264/271 completed and sealed the exact scores linked above for262/267 and Morrow265.')
p.write_text(t)
p=R/'docs/evidence/index.html';t=p.read_text();marker='<section id="refinement-262-267">'
htmlrows=''.join('<tr>'+''.join('<td>'+value+'</td>' for value in row)+'</tr>' for row in rows)
block='<section id="reviews-264-271"><h2>Fresh operators. Complete work.</h2><p>Reviewers264 and271 froze their own criteria before operating the exact products below. All eight earn daily adoption; four pass the reviewer’s world-class rule. Original deductions and failures remain available.</p><div class="table-wrap"><table><thead><tr><th>Exact input</th><th>Score</th><th>Daily</th><th>World-class</th></tr></thead><tbody>'+htmlrows+'</tbody></table></div><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md">Complete Atlas/Kanso264 verdict</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-271/PRODUCT-VERDICT.md">Complete six-product271 verdict</a></p><p>Follow-up implementations preserve the exact reviewed source and receive their own independent assessment.</p></section><section id="capability-272-cache-275"><h2>Run the specialized work.</h2><p><a href="../reviews/v08/capability-refinement-272/">Four native source-audit and diagram comparisons</a> preserve the complete repair note and the original overflowing diagram. Maintained Impeccable CLI/hook protocols and Diagram Design MCP check/render/export routes are exercised through two on-demand Skill references.</p><p><a href="../reviews/v08/release-checks/integration-275/cache-upgrade/">Three actual browser-update failures and fixes</a> show why a new worker could still execute old source. Corrected precache requests load current files while complete work survives update and offline return.</p><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-273/PUBLISHED.md">Published273: three original workflows green,443 public files and57 installed files matched.</a></p></section>'
assert t.count(marker)==1;t=t.replace(marker,block+marker,1)
t=t.replace('Fresh264/271 reviews are operating the new sources. Earlier scores below remain attached to their exact versions.','Fresh264/271 completed the sealed results above. Earlier scores below remain attached to their exact versions.')
p.write_text(t)
(E/'status-publication.json').write_text(json.dumps({'paths':paths,'newReviews':['264','271'],'newPairs':{'capability272':4,'cache275':3},'previous38PairsRetained':True,'catalogue503Retained':True,'oldScoresRetained':True,'latestReviewedScores':rows,'existingPublication273':{'public':443,'installed':57},'newSkillFiles':59},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'publishedStatusFiles':len(paths),'latestReviews':['264','271'],'originalJudgmentsRetained':True}))
