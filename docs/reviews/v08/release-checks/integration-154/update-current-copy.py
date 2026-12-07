from pathlib import Path
from datetime import datetime, timezone
import json, re, difflib, subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-154'
E=R/'evidence/v08/release-checks/integration-154'
D.mkdir(parents=True,exist_ok=True); E.mkdir(parents=True,exist_ok=True)
changes=[]
def update(rel, transform):
    p=R/rel; before=p.read_text(); after=transform(before)
    assert before!=after,rel
    for name,value in [('copy-before',before),('copy-after',after)]:
        dest=E/name/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(value)
    p.write_text(after)
    changes.append((rel,before,after))
def section(text, heading, transform):
    a=text.index(heading); b=text.find('\n## ',a+len(heading))
    if b<0:b=len(text)
    return text[:a]+transform(text[a:b])+text[b:]
enrows="""| [Training Atlas139](docs/reviews/v08/atlas-cold-149/phase1-sealed-report.md) | 8.08/10 | Daily Yes; world-class No |
| [Kanso140](docs/reviews/v08/kanso-cold-150/phase1-report.md) | 86/100 | Daily Yes; world-class No |
| [Stillwork47](docs/reviews/v08/ordinary-cold-136/report.phase1.md) | 95/100 | Daily Yes; world-class No |
| [頁邊 bookshop10](docs/reviews/v08/ordinary-cold-136/report.phase1.md) | 93/100 | Daily Yes; world-class No |
| [MANRI13](docs/reviews/v08/ordinary-cold-136/report.phase1.md) | 99.5/100 | Daily and world-class Yes |"""
enparagraph="""Each fresh reviewer freezes its rubric, operates the complete interface with its own data, and seals the UI judgment before reading the Skill or competitors. Scores retain their original scales and exact operated versions. Atlas149 preserves33 complete native records and two images through fresh transfer and a whole-browser/runtime offline restart; its8.08 records week-selection, long-note placement, enlarged controls and an immediate-Save/reload draft-tail loss. Kanso150 preserves18 full notes,23 native versions and both images through online and cold-offline transfer; its86 identifies long-name navigation, fixed-header height, scheduling placement and enlarged search density. Every original deduction remains public.

[Ordinary136](docs/reviews/v08/ordinary-cold-136/report.phase1.md) seals95/93/99.5 for47/10/13. Its four density and enlarged-text findings are addressed by [ordinary141](docs/reviews/v08/ordinary-evolution-141/handoff.md) and [canonical integration144](docs/reviews/v08/release-checks/integration-144/README.md): the current entries are Stillwork48, bookshop11 and MANRI14. Independent151 is operating these successors with its own full workload. Their new score will belong to that separate review."""
zhrows="""| [Training Atlas139](docs/reviews/v08/atlas-cold-149/phase1-sealed-report.md) | 8.08/10 | 日常採用 Yes；世界級 No |
| [Kanso140](docs/reviews/v08/kanso-cold-150/phase1-report.md) | 86/100 | 日常採用 Yes；世界級 No |
| [Stillwork47](docs/reviews/v08/ordinary-cold-136/report.phase1.md) | 95/100 | 日常採用 Yes；世界級 No |
| [頁邊書店10](docs/reviews/v08/ordinary-cold-136/report.phase1.md) | 93/100 | 日常採用 Yes；世界級 No |
| [MANRI13](docs/reviews/v08/ordinary-cold-136/report.phase1.md) | 99.5/100 | 日常採用與世界級 Yes |"""
zhparagraph="""每位 reviewer 先封存自己的準則，再操作完整介面、自己建立資料，最後才閱讀 Skill 與競品。分數保留原始尺度，對應當時實際操作的版本。Atlas149 的33筆完整原生紀錄與兩張圖片通過全新搬移及整個瀏覽器／runtime關閉後離線重開；8.08分列出週次選取、長說明位置、放大控制項與立即儲存／重新整理漏掉草稿尾端文字的問題。Kanso150 的18篇完整筆記、23份原生版本與兩張圖片通過線上及離線冷啟動後搬移；86分的扣分集中在長名稱導覽、固定標頭高度、排程位置與放大搜尋結果的密度。所有原始扣分完整保留。

[Ordinary136](docs/reviews/v08/ordinary-cold-136/report.phase1.md) 對47／10／13封存95／93／99.5。四項密度與文字放大問題已有 [ordinary141](docs/reviews/v08/ordinary-evolution-141/handoff.md) 實作及 [整合144](docs/reviews/v08/release-checks/integration-144/README.md)；目前入口為Stillwork48、書店11、MANRI14。Independent151 正以自行建立的完整資料操作新版，後續成績將對應這次獨立審查。"""
def en(text):
    def products(s):
        s=re.sub(r'^\| Training Atlas \|.*$', '| Training Atlas | Evolution139 is deployed: compact completed sets, contextual reuse and complete native offline backup. Builder replay restores43 complete records, four source-import frames and three exact image binaries; ordinary local edits cause zero additional backup downloads. | [Matched views, full native operations and deployment](docs/cases/products/atlas/v08/iteration-139/README.md) |',s,flags=re.M)
        return re.sub(r'^\| Kanso \|.*$', '| Kanso | Evolution140 is deployed: compact full-title navigation, earlier writing on short screens, usable enlarged location/menu controls and consistent offline descendant navigation. In matched actual builds, four normal list rows decrease752→516px; the short-phone body begins at156.30px, previously245.56px. | [Matched actual builds, native operations and deployment](docs/cases/products/kanso/v08/iteration-140/README.md) |',s,flags=re.M)
    text=section(text,'## Real products, continued improvement',products)
    def review(s):
        a=s.index('| [Training Atlas');b=s.index('\n\nThe latest [Atlas115')
        return s[:a]+enrows+'\n\n'+enparagraph+'\n'+s[b:]
    text=section(text,'## Comparison and independent judgment',review)
    anchor='\n## Comparison and independent judgment'
    extra="\n[Skill152](docs/reviews/v08/skill-evolution-152/README.md) adds optional Hallmark-curated subject search through the same material command. A real acquired photograph retains complete curator and current Commons provenance after materialization, with inspected desktop/phone crops. [Skill148](docs/reviews/v08/skill-evolution-148/README.md) carries the observed native-offline and working-space lessons into the existing frontend and layout guidance.\n"
    return text.replace(anchor,extra+anchor,1)
def zh(text):
    def products(s):
        s=re.sub(r'^\| Training Atlas \|.*$', '| Training Atlas | Evolution139 已上線：緊湊完成組、情境式重用與完整原生離線備份。Builder重播還原43筆完整紀錄、四份來源匯入資料與三張位元組一致的圖片；一般本機編輯不會增加備份下載。 | [前後對比、完整原生操作與部署](docs/cases/products/atlas/v08/iteration-139/README.md) |',s,flags=re.M)
        return re.sub(r'^\| Kanso \|.*$', '| Kanso | Evolution140 已上線：緊湊長標題導覽、短螢幕更早進入正文、可操作的放大位置／選單控制，以及一致的離線子層筆記導覽。相同正式build對比中，四筆一般清單列由752降至516px；短手機正文起點由245.56上移至156.30px。 | [實際build前後對比、原生操作與部署](docs/cases/products/kanso/v08/iteration-140/README.md) |',s,flags=re.M)
    text=section(text,'## 真實產品，持續改進',products)
    def review(s):
        a=s.index('| [Training Atlas');b=s.index('\n\n最新 [Atlas115')
        return s[:a]+zhrows+'\n\n'+zhparagraph+'\n'+s[b:]
    text=section(text,'## 競品比較與獨立判斷',review)
    anchor='\n## 競品比較與獨立判斷'
    extra="\n[Skill152](docs/reviews/v08/skill-evolution-152/README.md) 讓既有素材指令可選用Hallmark策展資料搜尋具體主題。實際下載的照片在換風格後保留完整策展與當前Commons來源，桌面／手機裁切均已檢視。[Skill148](docs/reviews/v08/skill-evolution-148/README.md) 則把原生離線與工作空間的實測教訓寫回既有前端與版面指引。\n"
    return text.replace(anchor,extra+anchor,1)
update('README.md',en);update('README.zh-TW.md',zh)
register="""## Current actual products, sealed149/150 reviews and material152

| Exact independently operated input | Original score | Daily adoption | World-class under its own rubric |
| --- | ---: | --- | --- |
| [Training Atlas139](atlas-cold-149/phase1-sealed-report.md) |8.08/10|Yes|No|
| [Kanso140](kanso-cold-150/phase1-report.md) |86/100|Yes|No|
| [Stillwork47](ordinary-cold-136/report.phase1.md) |95/100|Yes|No|
| [頁邊 bookshop10](ordinary-cold-136/report.phase1.md) |93/100|Yes|No|
| [MANRI13](ordinary-cold-136/report.phase1.md) |99.5/100|Yes|Yes|

Atlas149 authors33 complete native records and two media objects. Fresh native transfer and whole-browser/runtime cold offline continuation retain the complete data. Its original immediate-Save/reload observation loses the last eight draft characters; completing Save retains all2,785. Week selection, placement of the full planning note and enlarged controls remain recorded deductions. [Actual139 source and deployment](release-checks/integration-142/README.md) and the earlier134 score93 retain their exact stages.

Kanso150 authors18 full notes in nine notebooks plus Inbox, three levels,23 native history files and two images. Both full native round trips preserve every note/notebook/version field and every document/history/media binary; all18 notes read offline with exact complete text. Its86 records tall navigation, long-name fixed headers, the standalone scheduling action and enlarged search density. [Actual140 integration and matched full-workload views](release-checks/integration-143/README.md) remain separately recorded. Earlier135's92 belongs to126.

[Ordinary141](ordinary-evolution-141/handoff.md) resolves the four136 findings: desktop writing height, long-cover proportions, enlarged management action and footer wrapping. [Integration144](release-checks/integration-144/README.md) supplies current Stillwork48, bookshop11 and MANRI14, with a566,477-byte portable bookshop tested offline from its extracted files. Independent151 is operating these successors.

The catalogue now contains455 paired views. All447 preceding pairs retain their full original objects and files; four Atlas127 layout pairs and four matched actual Kanso126→140 pairs have their exact stages named. Builder native results and later independent judgments keep separate attribution.

[Skill148](skill-evolution-148/README.md) adds the observed offline-completeness, source-data and working-space lessons to existing guidance. [Skill152](skill-evolution-152/README.md) adds optional Hallmark-curated subject search to the existing photo workflow, with current Commons attribution, one real acquired image, full provenance retention and offline desktop/phone crop observations. The original weaker search matches and crop correction remain visible.

The latest package judgment remains [Atlas115 Phase2](atlas-cold-115/phase2.md): No / Yes / Conditional for removing all nine specialists, autonomous operational-web evolution and novice world-class output. All prior reports, criteria and failures below remain intact.

"""
update('docs/reviews/v08/README.md',lambda s:s.replace('# v0.8 review and iteration record\n\n','# v0.8 review and iteration record\n\n'+register,1).replace('## Latest ordinary product review and canonical integration','## Earlier ordinary product review and canonical integration130',1))
base='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'
rows=[
('atlas-cold-149/phase1-sealed-report.md','Training Atlas actual integrated139','8.08/10','Daily Yes; world-class No'),
('kanso-cold-150/phase1-report.md','Kanso actual integrated140','86/100','Daily Yes; world-class No'),
('ordinary-cold-136/report.phase1.md','Stillwork47','95/100','Daily Yes; world-class No'),
('ordinary-cold-136/report.phase1.md','頁邊 bookshop10','93/100','Daily Yes; world-class No'),
('ordinary-cold-136/report.phase1.md','MANRI13','99.5/100','Daily and world-class Yes')]
table='\n'.join(f'<tr><td><a href="{base+href}">{name}</a></td><td>{score}</td><td>{judgment}</td></tr>' for href,name,score,judgment in rows)
def compare(s):
    a=s.index('<section><h2>Latest operated product reviews.</h2>');b=s.index('<p>The latest <a',a)
    prefix='<section><h2>Latest operated product reviews.</h2><p>Fresh reviewers seal their own rubrics and UI judgments before reading the Skill, prior reports or competitors. Every score stays attached to its exact operated input and original scale.</p><div class="table-wrap"><table><thead><tr><th>Frozen input</th><th>Original score</th><th>Reviewer judgment</th></tr></thead><tbody>\n'+table+'</tbody></table></div>\n'
    detail='<p>Atlas149 preserves33 native records and two images through fresh transfer and whole-browser offline continuation. Its8.08 records selection, long-note placement, enlarged controls and immediate-Save/reload draft-tail loss. Kanso150 preserves18 complete notes,23 native versions and two images through both complete transfers and cold offline work; its86 records navigation density, the long-name fixed header, scheduling placement and enlarged search results. Every original deduction remains public.</p>\n<p>Ordinary136 seals95/93/99.5 for47/10/13. Its four findings are addressed in ordinary141 and canonical integration144; current entries are48/11/14. Independent151 is operating those successors. <a href="'+base+'release-checks/integration-144/README.md">Current sources and complete offline package</a>.</p>\n'
    return s[:a]+prefix+detail+s[b:]
update('docs/compare/index.html',compare)
casepath=R/'docs/cases/product-data.js'
original=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {cases} from './docs/cases/product-data.js';console.log(JSON.stringify(cases));"],cwd=R,text=True))
updated=json.loads(json.dumps(original))
atlas=next(c for c in updated if c['id']=='atlas')
atlas['review']='Independent149 evaluates actual integrated139 at8.08/10: daily adoption Yes, world-class No. Its complete native/cold-offline transfer passes; the original week selection, long-note placement, enlarged controls and immediate-Save/reload draft-tail deductions remain public. Cold134\u2019s93 belongs to integrated127.'
atlas['evidence'].insert(0,{'label':'Cold149 sealed judgment of actual139:8.08/10, complete own workload and original deductions','href':'../reviews/v08/atlas-cold-149/phase1-sealed-report.md'})
kanso=next(c for c in updated if c['id']=='kanso')
kanso['review']='Independent150 evaluates actual integrated140 at86/100: daily adoption Yes, world-class No. All18 complete notes,23 versions and both images survive native and cold-offline transfer. The remaining deductions concern long-name navigation, fixed-header height, scheduling placement and enlarged search density. Cold135\u2019s92 belongs to integrated126.'
kanso['evidence'].insert(0,{'label':'Cold150 sealed judgment of actual140:86/100, full native and cold-offline results','href':'../reviews/v08/kanso-cold-150/phase1-report.md'})
assert all(a['views']==b['views'] for a,b in zip(original,updated))
assert sum(len(c['views']) for c in updated)==455
update('docs/cases/product-data.js',lambda s:'export const cases = '+json.dumps(updated,ensure_ascii=False,indent=2)+';\n')
update('docs/cases/products/atlas/v08/iteration-139/README.md',lambda s:s.replace('Independent149 evaluates the newly integrated139 build with its own ordinary workload.','[Independent149](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-149/phase1-sealed-report.md) seals8.08/10 for newly integrated139: daily adoption Yes, world-class No. Its33-record/two-image native and cold-offline transfer passes. Week selection, long-note placement, enlarged controls and the immediate-Save/reload draft-tail loss remain original deductions.'))
update('docs/cases/products/kanso/v08/iteration-140/README.md',lambda s:s+'\n[Independent150](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-150/phase1-report.md) has sealed86/100 for actual140: daily adoption Yes, world-class No. Its18 full notes,23 native versions and two images pass complete native and cold-offline transfer. The original remaining deductions concern long-name navigation, the fixed header, scheduling placement and enlarged search density.\n')
(D/'current-copy.patch').write_text(''.join(''.join(difflib.unified_diff(a.splitlines(True),b.splitlines(True),fromfile='a/'+p,tofile='b/'+p)) for p,a,b in changes))
(E/'current-copy.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':[p for p,a,b in changes],'pairedViews':455,'allExistingViewObjectsUnchanged':True,'sealedReportsEdited':False},ensure_ascii=False,indent=2)+'\n')
print('CURRENT_COPY154_UPDATED',len(changes),'VIEWS455_UNCHANGED',flush=True)
