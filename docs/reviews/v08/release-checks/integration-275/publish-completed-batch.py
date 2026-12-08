import json
from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-275'
for filename,anchor,block in [
('README.md','[Atlas and Kanso262]',"""[Six working products276/277](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/) add **29 native pairs**: direct formatted editing and complete current-loan notes in [Stillwork/Borrowed276](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-276/), plus a complete enlarged-text job identity, one-Tab follow-up save, full original filenames and direct reservation editing in [four products277](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/). Complete native work, originals, cold/offline return, fresh import and the next genuine save remain in the evidence.

[Readable materials283](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-283/) add **six pairs** using the independent reviewer's complete long records. At320px the two main columns grow from69/78px to255px, with no text removed; directly opened preview files now support native selection and editing.

"""),
('README.zh-TW.md','[Atlas 與 Kanso262]',"""[六個工作產品276／277](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/) 新增 **29組原生對照**：[Stillwork與借物所276](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-276/) 支援直接編輯排版文件、直接讀到當次完整借用備註；[其餘四產品277](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/) 保留放大後的完整案件身份、一次Tab即可儲存追蹤、完整原檔名，以及直接修改預留資料。完整工作、原圖、冷啟動／離線、原生移轉與真正下一筆保存均保留證據。

[可讀材料283](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-283/) 新增 **六組對照**，使用獨立評審原始完整長文字。320px兩個正文欄由69／78px擴到255px，沒有刪減文字；直接開啟預覽檔案也能原生選取與編輯。

""")]:
 p=R/filename;t=p.read_text();i=t.index(anchor);t=t[:i]+block+t[i:]
 # Keep completed earlier comparisons accessible without placing their chronology ahead of the method.
 start=t.index(anchor);end=t.index('[Source audit and publication272]' if filename=='README.md' else '[來源檢查與出版272]',start)
 previous=t[start:end].strip();t=t[:start]+t[end:]
 summary='Earlier native refinements and their original evidence' if filename=='README.md' else '較早原生改進與原始證據'
 marker='<summary>'+summary+'</summary>\n'
 assert t.count(marker)==1;t=t.replace(marker,marker+'\n'+previous+'\n',1)
 lines=t.splitlines()
 for i,line in enumerate(lines):
  if not line.startswith('| ['):continue
  if any(key in line for key in ['留白 Frame Studio','慢日 MANRI','Morrow Press']):
   lines[i]=line.replace('ordinary-polish-267/HANDOFF.md','ordinary-refinement-277/HANDOFF.md').replace('ordinary-refinement-265/HANDOFF.md','ordinary-refinement-277/HANDOFF.md')
  if 'Stillwork]' in line:lines[i]=line.replace('ordinary-polish-267/HANDOFF.md','ordinary-refinement-276/HANDOFF.md')
  if '借物所]' in line:lines[i]=line.replace('ordinary-polish-267/comparison.html','ordinary-refinement-276/')
 t='\n'.join(lines)+'\n'
 marker='<details>\n<summary>'+('Earlier258/260 judgments, with their exact inputs' if filename=='README.md' else '較早258／260判斷及其確切受評版本')+'</summary>'
 novice=("""
A fresh novice built a shoe-repair workbench using only frozen Skill272 and sealed89/100. Another operator first reviewed that unchanged product without the Skill or prior findings:88/100, daily adoption Yes, world-class No. It then read all nine official sources and judged frozen Skill27586/100, primary adoption Yes and exclusive adoption No. The ordinary edit/undo and customer-commitment findings are retained;283 repairs its separately observed material-width and direct-file failures. [Novice270](docs/reviews/v08/novice-cold-270/product-verdict.md) · [Independent product274](docs/reviews/v08/novice-cold-274/product-verdict.md) · [Skill275 and nine official sources](docs/reviews/v08/novice-cold-274/skill-adoption-review.md). New279 operates the separate276/277 candidate sources; its result is not assigned here.

""" if filename=='README.md' else """
另一位全新建置者只用凍結Skill272完成修鞋工作台，自評89/100。額外評審先在未讀Skill及前人發現的情況下，操作同一個未修改產品：88/100、日用Yes、世界級No；再讀九個官方來源，判定凍結Skill275為86/100、主要採用Yes、唯一採用No。普通編輯／撤回與客人承諾的問題均保留；283修復其另行觀察到的材料閱讀寬度與直接開檔失敗。[新手270](docs/reviews/v08/novice-cold-270/product-verdict.md) · [獨立產品274](docs/reviews/v08/novice-cold-274/product-verdict.md) · [Skill275與九個官方來源](docs/reviews/v08/novice-cold-274/skill-adoption-review.md)。新的279正在操作獨立276／277候選，目前未替它指派結果。

""")
 assert t.count(marker)==1;t=t.replace(marker,novice+marker,1);p.write_text(t)
p=R/'docs/reviews/v08/README.md';t=p.read_text();first=t.split('\n',1)[0]
t=t.replace(first+'\n',first+"""

## Integrated276/277, novice270/274 and materials283

- [Stillwork/Borrowed276](ordinary-refinement-276/):9 native pairs,20 runnable files,8 integrated changes. Full formatted editing, original Markdown, visible current notes and original complete work survive cold/native transfer.
- [Four products277](ordinary-refinement-277/):20 pairs,96 runnable files,13 integrated changes. Eleven native originals are byte-equal; all four workspaces survive actual network-disconnected cold return, fresh import and next submitted edit.
- [Novice270 product](novice-cold-270/product-verdict.md):built with only frozen Skill272, first useful journey11m38s; builder score89.
- [Independent274 product](novice-cold-274/product-verdict.md):88, daily Yes, world-class No. Product judgment precedes the Skill and nine-source reading.
- [Independent274 Skill](novice-cold-274/skill-adoption-review.md):frozen27586, primary Yes, exclusive No. Nine official sources and actual Apple/catalog/material probes are preserved.
- [Materials283](skill-refinement-283/):6 matched pairs, two integrated Skill source changes. The exact installed-Chrome probe reproduces69/78px narrow text columns and expands both to255px with original content unchanged; direct-file native editing works.
- These implementations add35 pairs alongside the7 source-audit/cache pairs and the earlier retained catalogues. New279 judges276/277 separately. Formal Atlas/Kanso applications remain read-only.

""",1);p.write_text(t)
p=R/'docs/llms.txt';t=p.read_text();marker='## Sealed independent reviews264/271 and routes272/275'
block="""## Integrated276/277, independent274 and materials283

- [Stillwork and Borrowed276](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-276/):9 native pairs and8 integrated source changes. Formatted editing keeps original Markdown; current loan notes and separate contact/location use the existing working surface.
- [Morrow, MANRI, Frame and Bookshop277](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-277/):20 native pairs,13 integrated changes,11 byte-equal original downloads. Full native work survives complete Chrome/server shutdown, observed ERR_INTERNET_DISCONNECTED, fresh native import and the next genuine submitted save.
- [Novice270](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-270/product-verdict.md):only frozen Skill272; first useful journey11m38s, own product89.
- [Fresh product274](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-274/product-verdict.md):same unchanged product88; daily Yes, world-class No; judgment sealed before Skill/alternative research.
- [Fresh Skill274](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-274/skill-adoption-review.md):frozen Skill27586; primary Yes, exclusive No; nine official sources, Apple live query and complete long-content material probe.
- [Readable materials283](https://susuky.github.io/productive-ui/reviews/v08/skill-refinement-283/):two integrated Skill changes,6 native pairs. Original279.39px-wide rows have69.14/77.89px main columns; corrected columns are255.39px with complete strings unchanged. Native file-origin selection/edit now works by embedding the existing module in the generated preview.
- Original scores stay attached to their exact versions. New279 operates276/277, while later Atlas/Kanso and shoe-workbench refinements remain separate candidate work.

"""
assert t.count(marker)==1;p.write_text(t.replace(marker,block+marker,1))
p=R/'docs/evidence/index.html';t=p.read_text();marker='<section id="reviews-264-271">'
block='<section id="working-refinements-276-283"><h2>Make the next action easier.</h2><p><a href="../reviews/v08/ordinary-refinement-276/"><strong>Stillwork and Borrowed276 · 9 pairs</strong></a> preserve full formatted documents, originals and complete current loan notes. <a href="../reviews/v08/ordinary-refinement-277/"><strong>Four products277 · 20 pairs</strong></a> improve full job identity, follow-up save order, original filenames and direct reservation editing. Original work survives native transfer and a genuine next save.</p><p><a href="../reviews/v08/skill-refinement-283/"><strong>Readable materials283 · 6 pairs</strong></a> retain the independent reviewer’s complete input: at320px,69/78px text columns become255px. Directly opened preview files also support native editing.</p><p>Independent274 sealed the unchanged novice product at88/100, daily Yes and world-class No, then judged frozen Skill275 at86/100, primary Yes and exclusive No after reading all nine official sources. These exact findings remain public: <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-274/product-verdict.md">product verdict</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-274/skill-adoption-review.md">Skill adoption</a>. New279 reviews276/277 independently.</p></section>'
assert t.count(marker)==1;p.write_text(t.replace(marker,block+marker,1))
(E/'completed-batch-status.json').write_text(json.dumps({'nativePairs':{'capability272':4,'cache275':3,'ordinary276':9,'ordinary277':20,'materials283':6},'newPairsTotal':42,'integratedProductFiles':21,'integratedSkillRouteFiles':6,'closedReviewScopes':['264','270','271','274'],'pendingExcluded':['278','279','281'],'originalGradesRetained':True},indent=2)+'\n')
print('Completed batch status linked in five public entry files')
