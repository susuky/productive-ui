from pathlib import Path
import os,re,json,difflib,datetime,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-184/integration184-content'
E=R/'evidence/v08/release-checks/integration-184/integration184-content'
TARGETS=['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt']
REF={
 'atlas':'docs/reviews/v08/release-checks/integration-171/final-report.md',
 'atlas_review':'docs/reviews/v08/atlas-cold-161/phase1-report.md',
 'atlas_first':'docs/reviews/v08/atlas-cold-176/first-glance-sealed.md',
 'atlas_case':'docs/cases/products/training-atlas/v08/iteration-171/README.md',
 'kanso':'docs/reviews/v08/release-checks/integration-168/README.md',
 'kanso_review':'docs/reviews/v08/kanso-cold-169/phase1-sealed.md',
 'kanso_case':'docs/cases/products/kanso/v08/iteration-165/README.md',
 'ordinary':'docs/reviews/v08/ordinary-cold-180/phase1-report.md',
 'ordinary_rubric':'docs/reviews/v08/ordinary-cold-180/preregistration.md',
 'prior':'docs/reviews/v08/ordinary-cold-172/report-phase1.md',
 'prior_rubric':'docs/reviews/v08/ordinary-cold-172/rubric-pre-ui.md',
 'integration':'docs/reviews/v08/release-checks/integration-181/README.md',
 'manri':'docs/reviews/v08/ordinary-evolution-182/report.md',
}
def link(file,label,key):return '['+label+']('+os.path.relpath(R/REF.get(key,key),(R/file).parent)+')'
def products_md(file,zh=False):
 l=lambda label,key:link(file,label,key)
 if zh:
  return f"""| 目前入口 | 已實作與驗證的結果 | 原始紀錄 |
| --- | --- | --- |
| Training Atlas 171 | 320×568 真 2× 文字的第一欄由 y478.375 提前至 y361.5625，增加 116.8125 px 工作空間；390×480 真 2× 由 y395.171875 提前至 y317.171875。原生數值輸入、Undo／Redo、一次 Save／Reload、空白環境還原保留全部 98 筆紀錄與兩份原始附件。 | {l('正式部署與完整原生驗證','atlas')} · {l('五組最新 matched pairs','atlas_case')} |
| Kanso 165，整合 168 | 已部署的版本以原生 ZIP 保留完整 204 字未完成 capture、目的筆記本與 14,259-byte PNG；全新 profile 匯入後再匯出，全欄位與原始 bytes 對應。 | {l('實際整合、部署與移轉','kanso')} · {l('最新 matched pair','kanso_case')} |
| Stillwork 51／頁邊 14／MANRI 18 | 目前公開入口。MANRI 18 移除三個任意文字上限，完整 13,422 字 pending notes 通過原生輸入、Undo／Redo、Save／Reload、JSON／TXT／EML 與全新匯入。 | {l('51／14 整合與離線包','integration')} · {l('18 最小來源變更與完整長稿','manri')} |

六產品 catalogue 現有 **469 組 matched pairs**：新增 Atlas 171 的五組及 Kanso 165 的一組，原 463 組完整保留。頁邊 14 的 **568,592-byte 離線 ZIP** 通過首次離線 file:// 開啟、整個 Chrome 關閉後重開，以及全新 profile 的完整 saved＋pending 原生還原。{l('可下載套件與原生證據','integration')}。

"""
 return f"""| Current entry | Implemented and verified result | Original record |
| --- | --- | --- |
| Training Atlas 171 | At 320×568 with true 2× text, the first input moves from y478.375 to y361.5625, gaining 116.8125 px. At 390×480 and 2× it moves from y395.171875 to y317.171875. Native numeric input, Undo/Redo, one Save/Reload and fresh restoration preserve all 98 records and both original attachments. | {l('Deployment and complete native verification','atlas')} · {l('Five latest matched pairs','atlas_case')} |
| Kanso 165, integrated in 168 | The deployed build transfers the complete 204-character unfinished capture, notebook destination and 14,259-byte PNG through native ZIP export, blank-profile import and re-export. | {l('Actual integration, deployment and transfer','kanso')} · {l('Latest matched pair','kanso_case')} |
| Stillwork 51 / 頁邊 14 / MANRI 18 | Current public entries. MANRI 18 removes three arbitrary text limits; the complete 13,422-character pending notes pass native input, Undo/Redo, Save/Reload, JSON/TXT/EML and fresh import. | {l('51/14 integration and portable package','integration')} · {l('18 minimal source and complete long-writing proof','manri')} |

The six-product catalogue contains **469 matched pairs**: five new Atlas 171 pairs and one Kanso 165 pair, with all 463 earlier pairs retained. The **568,592-byte Book 14 offline ZIP** passes first offline file navigation, whole-Chrome close/reopen and complete saved-plus-pending restoration in a blank profile. {l('Package and native evidence','integration')}.

"""
def reviews_md(file,zh=False):
 l=lambda label,key:link(file,label,key)
 if zh:
  return f"""### 最新封存判斷與受審版本

| 實際受審版本／review | 原始分數 | 日常使用與世界級判斷 |
| --- | ---: | --- |
| {l('Atlas 153／cold 161','atlas_review')} | 86/100 | 正常字級日常表現強；放大文字有明顯摩擦。World-class No。 |
| {l('Kanso 165／cold 169','kanso_review')} | 90/100 | 日常 No；world-class No。 |
| {l('Stillwork 51／cold 180','ordinary')} | 90/100 | 實測文字／對話日常流程 Pass；world-class No。 |
| {l('頁邊 14／cold 180','ordinary')} | 87/100 | 日常判定保留；world-class No。 |
| {l('MANRI 17／cold 180','ordinary')} | 86/100 | 長稿日常流程 Fail；world-class No。 |

180 的三個產品 first glance 全部 Pass。Stillwork 保留完整長文、saved／pending、對話關聯及正常關閉後的冷啟離線編輯。頁邊在 harness 突停後曾缺少 pending 描述，受控的整個瀏覽器正常關閉重測通過；原事件與日常判定保留。MANRI 17 的 7,127 字原稿被原生欄位限為 5,000 字，purpose 也少了第 201 字。三者在該次原創 PNG 工作量中都沒有原生圖片上傳入口，這項缺口保留在原評審。{l('180 完整報告','ordinary')} · {l('180 事前 rubric','ordinary_rubric')}。

較早的 {l('cold 172','prior')} 對 **Stillwork 50／頁邊 13／MANRI 16** 分別封存 **97.5／97／98.5**，三者通過該次世界級門檻；其 {l('原 rubric','prior_rubric')}、資料與全部扣分獨立保留。MANRI 18 的後續文字上限修正已有 {l('182 原生證據','manri')}，尚無新的獨立分數。

Kanso 169 的主要缺陷是全選內文後 Backspace 會加入空目標頁面連結，重新輸入、Save／Reload 後仍存在；完整資料鏈得 22/22，日常決策依寫作門檻判為 No。後續 177 工作尚未完成。Atlas 176 任務已歸檔，整體評審仍為 **UNSEALED**，受審的是較早的 `index-B1pGGHqu.js`；目前正式 171 為 `index-Cbyd7Id6.js`。{l('176 原始第一眼紀錄','atlas_first')}與 {l('171 部署紀錄','atlas')}保留各自版本。

"""
 return f"""### Latest sealed judgments and exact inputs

| Operated input / review | Original score | Daily-use and world-class judgment |
| --- | ---: | --- |
| {l('Atlas 153 / cold 161','atlas_review')} | 86/100 | Strong normal-text use; material enlarged-text friction. World-class No. |
| {l('Kanso 165 / cold 169','kanso_review')} | 90/100 | Daily No; world-class No. |
| {l('Stillwork 51 / cold 180','ordinary')} | 90/100 | Measured text/conversation journey Pass; world-class No. |
| {l('頁邊 14 / cold 180','ordinary')} | 87/100 | Daily judgment withheld; world-class No. |
| {l('MANRI 17 / cold 180','ordinary')} | 86/100 | Long-writing daily journey Fail; world-class No. |

All three products pass cold 180's first-glance gate. Stillwork retains complete long writing, saved/pending states, conversation relationships and orderly cold-offline edits. Bookshop loses a pending description after an abrupt harness termination; the controlled whole-browser close/reopen passes, with the original incident and withheld daily judgment retained. MANRI 17 admits 5,000 of the 7,127 original notes characters and 200 of 201 purpose characters. None of the three offers a native upload path for that review's original PNG workload. {l('Full 180 report','ordinary')} · {l('Preregistered 180 rubric','ordinary_rubric')}.

Earlier {l('cold 172','prior')} seals **97.5 / 97 / 98.5** for **Stillwork 50 / Book 13 / MANRI 16**, all passing its own world-class rule. Its {l('original rubric','prior_rubric')}, workload and every deduction remain separate. MANRI 18 has the subsequent {l('182 native long-input correction','manri')} and no new independent score.

Kanso 169's main blocker is an empty-target page link inserted by native Select All then Backspace, retained after rewriting, Save and Reload. Its complete data chain earns 22/22; the daily decision follows its writing gate. Later 177 work is unfinished. Atlas 176's task is archived and its overall review remains **UNSEALED** on the earlier `index-B1pGGHqu.js` candidate; deployed 171 uses `index-Cbyd7Id6.js`. The {l('176 first-glance record','atlas_first')} and {l('171 deployment record','atlas')} retain their exact inputs.

"""
def web(key,label):
 return '<a href="https://github.com/susuky/productive-ui/blob/main/'+REF.get(key,key)+'">'+label+'</a>'
def html_products():
 return '<section id="current-products"><h2>Current integrated products.</h2><p>The six-product catalogue contains <strong>469 matched pairs</strong>: five new Atlas 171 pairs, one Kanso 165 pair and all 463 earlier pairs. '+web('atlas_case','Atlas 171 cases')+' · '+web('kanso_case','Kanso 165 case')+'.</p><ul><li><strong>Training Atlas 171</strong> — at 320×568 and true 2× text, the first input moves y478.375→361.5625, a 116.8125 px gain; at 390×480 and 2×, y395.171875→317.171875. Native input, Undo/Redo, one Save/Reload and fresh restoration preserve all 98 records and both original attachments. '+web('atlas','Deployed source and complete native proof')+'.</li><li><strong>Kanso 165, integrated in 168</strong> — the complete 204-character unfinished capture, notebook destination and 14,259-byte original PNG survive native ZIP export, blank-profile import and re-export. '+web('kanso','Actual deployment and transfer')+'.</li><li><strong>Stillwork 51, Book 14 and MANRI 18</strong> — current public entries. The 568,592-byte Book 14 ZIP passes offline first file navigation, whole-Chrome restart and complete saved-plus-pending restoration. MANRI 18 removes three text limits and preserves the full 13,422-character pending note through native editing and complete transfer. '+web('integration','51/14 integration and package')+' · '+web('manri','18 source and long-writing proof')+'.</li></ul></section>\n'
def html_reviews():
 rows=[
 ('atlas_review','Atlas 153 · cold 161','86/100','Strong normal-text use; enlarged-text friction.<br>World-class: No'),
 ('kanso_review','Kanso 165 · cold 169','90/100','Daily: No<br>World-class: No'),
 ('ordinary','Stillwork 51 · cold 180','90/100','Text/conversation daily journey: Pass<br>World-class: No'),
 ('ordinary','頁邊 14 · cold 180','87/100','Daily: withheld<br>World-class: No'),
 ('ordinary','MANRI 17 · cold 180','86/100','Long-writing daily journey: Fail<br>World-class: No')]
 table='<div class="ref-review-results"><table class="ref-comparison ref-current-reviews"><thead><tr><th scope="col">Exact operated input</th><th scope="col">Score</th><th scope="col">Judgment</th></tr></thead><tbody>'+''.join('<tr><th scope="row">'+web(k,label)+'</th><td>'+score+'</td><td>'+judgment+'</td></tr>'for k,label,score,judgment in rows)+'</tbody></table></div>'
 return '<section id="current-reviews"><h2>Latest sealed product judgments.</h2><p>Each score retains its exact operated version, original workload and preregistered rubric.</p>'+table+'<p>All three ordinary products pass cold 180’s first-glance gate. Stillwork retains its complete text/conversation journey. Bookshop’s abrupt-harness-termination pending-draft incident remains recorded; the controlled normal shutdown passes. MANRI 17 truncates its 7,127-character original notes to 5,000 characters and its 201-character purpose to 200. The original PNG workload has no native upload path in any of the three. '+web('ordinary','Full sealed 180 report')+' · '+web('ordinary_rubric','180 rubric')+'.</p><p>'+web('prior','Earlier cold 172')+' assigns <strong>97.5 / 97 / 98.5</strong> to <strong>Stillwork 50 / Book 13 / MANRI 16</strong>; all pass '+web('prior_rubric','that review’s world-class rule')+'. MANRI 18 has '+web('manri','separate complete long-input correction evidence')+' and no new independent score.</p><p>Kanso 169 records an empty-target page link after native Select All and Backspace, persisting through rewrite, Save and Reload; its writing gate withholds daily adoption despite the full data chain earning 22/22. Kanso 177 work is unfinished. Atlas 176 is archived with its overall review <strong>UNSEALED</strong> on an earlier 171 candidate; '+web('atlas','the current deployed 171 build')+' has its own final source and native verification. '+web('atlas_first','Original 176 first-glance record')+'.</p></section>\n'
def once(text,old,new):
 assert text.count(old)==1,(old[:120],text.count(old));return text.replace(old,new,1)
def metadata(text):
 pat=r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)'
 match=re.search(pat,text);assert match
 obj=json.loads(match.group(2));old=list(obj.get('citation',[]))
 for key in ['atlas','atlas_review','kanso','kanso_review','ordinary','prior','integration','manri']:
  value='https://github.com/susuky/productive-ui/blob/main/'+REF[key]
  if value not in old:old.append(value)
 obj['citation']=old;obj['dateModified']='2026-12-07'
 return text[:match.start(2)]+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+text[match.end(2):]
before={file:(R/file).read_text()for file in TARGETS};after={}
for file,zh in [('README.md',False),('README.zh-TW.md',True)]:
 text=before[file]
 heading='## 真實產品，持續改進\n\n'if zh else'## Real products, continued improvement\n\n'
 history='### 較早部署階段的實作紀錄\n\n'if zh else'### Earlier deployed comparisons\n\n'
 text=once(text,heading,heading+products_md(file,zh)+history)
 if zh:
  text=text.replace('| 目前實作的改善 |','| 該階段實作的改善 |',1).replace('Evolution153 已上線：','Evolution153 當時已上線：',1).replace('Evolution155 已上線：','Evolution155 當時已上線：',1)
  text=text.replace('[最新日常產品整合163]','[較早日常產品整合163]',1).replace('獨立162正在依自己的準則操作這些新版本。','原整合紀錄指明獨立162操作該階段版本。',1)
  text=once(text,'## 競品比較與獨立判斷\n\n','## 競品比較與獨立判斷\n\n'+reviews_md(file,True)+'### 較早封存的原始評分\n\n')
  text=text.replace('| 最近一次獨立操作的版本 |','| 較早獨立操作的版本 |',1).replace('；目前入口為Stillwork48、書店11、MANRI14。','；該次入口為Stillwork48、書店11、MANRI14。',1).replace('Independent151 對目前48／11／14封存','Independent151 對該次48／11／14封存',1)
  marker='[Productive UI 正式網站驗證](docs/discoverability/README.md)'
  addition='AI Discoverability 的 main 已公開發布至 [9c40969](https://github.com/susuky/ai-discoverability/commit/9c40969)。保留的搜尋觀察中，Google 精確查詢 `productive-ui` 的第 1 名目標尚未達成；本次內容整合沒有新增 SERP 測試。\n\n'
 else:
  text=text.replace('| Current implemented gain |','| Gain at the recorded stage |',1).replace('Evolution153 is deployed:','Evolution153 was deployed:',1).replace('Evolution155 is deployed:','Evolution155 was deployed:',1)
  text=text.replace('[Current ordinary integration163]','[Earlier ordinary integration163]',1).replace(' publishes Stillwork49',' published Stillwork49',1).replace('Independent162 is operating these successors under its own rubric.','The original integration record identifies independent162 as the reviewer of that stage.',1)
  text=once(text,'## Comparison and independent judgment\n\n','## Comparison and independent judgment\n\n'+reviews_md(file)+'### Earlier sealed scores\n\n')
  text=text.replace('| Most recently independently operated input |','| Earlier independently operated input |',1)
  marker='[Productive UI public verification](docs/discoverability/README.md)'
  addition='AI Discoverability main is publicly released at [9c40969](https://github.com/susuky/ai-discoverability/commit/9c40969). In the retained search observations, the exact Google query `productive-ui` has not reached the rank-one target; this content integration adds no new SERP test.\n\n'
 text=once(text,marker,addition+marker);after[file]=text.replace('`',chr(96))
file='docs/reviews/v08/README.md';text=before[file]
header='# v0.8 review and iteration record\n\n'
current='## Current integrated entries and sealed 161 / 169 / 180 judgments\n\n'+products_md(file)+reviews_md(file)+'The current Atlas entry is `/assets/index-Cbyd7Id6.js` and Kanso is `/assets/index-BYX-kRhS.js`. Atlas 176 operated the earlier `/assets/index-B1pGGHqu.js` candidate; its archived overall review is UNSEALED. Kanso 177 is unfinished. Existing sealed scores retain their original inputs.\n\n'
text=once(text,header,header+current)
text=once(text,'## Current actual products, sealed149/159/151 reviews and integrated153/155/156','## Earlier actual products, sealed149/159/151 reviews and integrated153/155/156')
text=text.replace('supplies current Stillwork49, bookshop12 and MANRI15.','supplied the Stillwork49, bookshop12 and MANRI15 entries at that stage.',1).replace('Fresh161 and162 are independently operating Atlas153 and these ordinary successors.','At that stage, fresh161 and162 were independently operating Atlas153 and those ordinary successors.',1)
after[file]=text.replace('`',chr(96))
file='docs/compare/index.html';text=before[file]
marker='<section><h2>Latest operated product reviews.</h2>'
text=once(text,marker,html_products()+html_reviews()+'<section><h2>Earlier operated product reviews.</h2>')
text=text.replace('Independent151 now seals 84/90/90','Independent151 sealed 84/90/90',1).replace('463 matched real-product views','463 matched views at the earlier integration',1)
after[file]=metadata(text)
file='docs/evidence/index.html';text=before[file]
text=once(text,'<section><h2>Compare current product changes.</h2>',html_products()+'<section><h2>Earlier deployed product changes.</h2>')
text=text.replace('contains463 matched pairs. Atlas153 and Kanso155 are deployed','contained463 matched pairs at that stage. Atlas153 and Kanso155 were deployed',1)
text=once(text,'<section id="current-reviews"><h2>Read the latest sealed judgments.</h2>',html_reviews()+'<section id="earlier-reviews"><h2>Earlier sealed judgments.</h2>')
text=text.replace('Independent151 now seals 84/90/90','Independent151 sealed 84/90/90',1)
marker='The latest unquoted Google query encountered a traffic challenge, so that observation contains no new organic rank.'
addition='The recorded unquoted Google query encountered a traffic challenge and produced no new organic rank. AI Discoverability main is now public at <a href="https://github.com/susuky/ai-discoverability/commit/9c40969">9c40969</a>. The exact Google query <code>productive-ui</code> has not reached the rank-one target in the retained observations; this content integration adds no new SERP test.'
text=once(text,marker,addition);after[file]=metadata(text)
file='docs/llms.txt';text=before[file]
current='## Current deployed products\n\n'
items=[
 ('atlas_case','Training Atlas 171 matched cases','Five new matched pairs. Deployed entry /assets/index-Cbyd7Id6.js; true 2× first-input y478.375→361.5625 at 320×568, gaining116.8125px; y395.171875→317.171875 at390×480. All98 native records and two original attachments survive numeric Undo/Redo, Save/Reload and fresh restoration.'),
 ('kanso_case','Kanso 165 matched case','One new pair. Integrated168 deployed entry /assets/index-BYX-kRhS.js preserves the complete204-character unfinished capture, destination and original14,259-byte PNG through native transfer.'),
 ('atlas','Atlas 171 complete native and deployment report','Final source, full98-record comparisons, original media bytes, actual keyboard input and publication receipt.'),
 ('kanso','Kanso integration168 native transfer','Exact165 implementation, complete unfinished capture, saved workspace and fresh-profile ZIP comparison.'),
 ('integration','Current ordinary51/14 integration','Stillwork51 and Book14, exact representative screens and a568,592-byte Book14 portable package verified with offline first file navigation and whole-Chrome restart.'),
 ('manri','Current MANRI18','Three maxlength attributes removed; complete13,422-character pending notes, purpose/contact, native Undo/Redo, Save/Reload, JSON/TXT/EML and fresh native re-export. No new independent score.')]
for key,label,desc in items:current+='- ['+label+'](https://github.com/susuky/productive-ui/blob/main/'+REF[key]+'): '+desc+'\n'
current+='\nThe six-product catalogue contains469 matched pairs: five Atlas171 and one Kanso165 additions, with all463 earlier pairs retained.\n\n## Latest sealed judgments\n\n'
items=[
 ('atlas_review','Atlas153, cold161','86/100. Strong normal-text daily use with material enlarged-text friction; world-class No. This score belongs to153.'),
 ('kanso_review','Kanso165, cold169','90/100. Daily No; world-class No. Native Select All/Backspace inserts an empty-target page link that persists after rewriting, Save and Reload. Full data continuity earns22/22. Later177 work is unfinished.'),
 ('ordinary','Stillwork51 / Book14 / MANRI17, cold180','90/87/86. All first-glance gates pass. Stillwork passes the measured text/conversation daily journey; Book daily judgment is withheld after an abrupt-termination pending-draft incident, with orderly shutdown repeat passing; MANRI long-writing fails at native5000/200 limits. World-class No for all. The original PNG workload has no native upload path in any of the three.'),
 ('prior','Earlier Stillwork50 / Book13 / MANRI16, cold172','97.5/97/98.5 under the independently preregistered172 rubric; all pass its world-class rule. Complete original findings and evidence retained.')]
for key,label,desc in items:current+='- ['+label+'](https://github.com/susuky/productive-ui/blob/main/'+REF[key]+'): '+desc+'\n'
current+='\nAtlas176 is archived with its overall review UNSEALED on the earlier /assets/index-B1pGGHqu.js candidate. Its first-glance note retains that version. The current deployed171 entry is /assets/index-Cbyd7Id6.js.\n\n'
text=once(text,'## Current sealed evidence\n\n',current+'## Earlier sealed evidence\n\n')
text=text.replace('[Current ordinary product integration163]','[Earlier ordinary product integration163]',1).replace('Independent162 review is in progress.','The original record names independent162 as the reviewer of that stage.',1)
marker='## Language\n\n'
addition='AI Discoverability main is publicly released at [9c40969](https://github.com/susuky/ai-discoverability/commit/9c40969). The exact Google query `productive-ui` has not reached the rank-one target in retained observations; this content integration adds no new SERP test.\n\n'
text=once(text,marker,addition+marker);after[file]=text.replace('`',chr(96))
# Keep all original benchmark facts and historical report links.
for file in TARGETS:
 assert before[file]!=(after[file]),file
 assert (R/file).read_text()==before[file],file
for file in ['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt']:
 assert 'ordinary-cold-180/phase1-report.md'in after[file] and 'kanso-cold-169/phase1-sealed.md'in after[file] and 'ordinary-cold-172/report-phase1.md'in after[file],file
 assert '97.5'in after[file] and '98.5'in after[file] and '469'in after[file],file
assert not (E/'preimages').exists()
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True);patch=[];manifest=[]
for file in TARGETS:
 p=E/'preimages'/file;q=E/'postimages'/file;p.parent.mkdir(parents=True,exist_ok=True);q.parent.mkdir(parents=True,exist_ok=True);p.write_text(before[file]);q.write_text(after[file])
for file in TARGETS:
 (R/file).write_text(after[file]);patch.extend(difflib.unified_diff(before[file].splitlines(True),after[file].splitlines(True),fromfile='a/'+file,tofile='b/'+file,n=3))
 manifest.append({'path':file,'beforeBytes':len(before[file].encode()),'afterBytes':len(after[file].encode()),'preimage':str((E/'preimages'/file).relative_to(R)),'postimage':str((E/'postimages'/file).relative_to(R))})
(D/'changes.patch').write_text(''.join(patch))
result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'files':manifest,'exactSixExistingEntries':True,'traditionalChineseFilename':'README.zh-TW.md','oldReportsAndBenchmarkRetained':True,'caseCount':469,'newPairs':{'Atlas171':5,'Kanso165':1},'historicalPairs':463,'primarySources':REF,'df':subprocess.check_output(['df','-P','/'],text=True)}
(E/'manifest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'updated':TARGETS,'patchLines':len(patch),'df':result['df']}))
