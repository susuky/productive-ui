#!/usr/bin/env python3
"""Publish frozen reviews, the actual Atlas120 change, and the operated capture fix."""
from pathlib import Path
from datetime import datetime, timezone
from PIL import Image
import json, shutil, difflib, re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-124'
E=R/'evidence/v08/release-checks/integration-124'
W=R/'.artifacts/release-integration-124'
for p in (D,E,W):p.mkdir(parents=True,exist_ok=True)
changes={}
def edit(rel,after):
    p=R/rel;before=p.read_text()
    if before==after:return
    dest=E/'public-preimages'/rel
    assert not dest.exists(),str(dest)
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(before);p.write_text(after);changes[rel]=(before,after)
def write_new(rel,text):
    p=R/rel;assert not p.exists(),str(p)
    p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text)
def jwrite(path,value):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')

# The independent experiment's exact first output and refined output become replayable.
archive=[]
for phase in ('first-delivery','candidate'):
    src=R/'.artifacts/atlas-cold-115/phase2'/phase
    dst=R/'evidence/v08/atlas-cold-115/phase2/replay-source'/phase
    assert src.is_dir() and not dst.exists()
    dst.mkdir(parents=True)
    for p in sorted(src.iterdir()):
        assert p.is_file(),str(p)
        shutil.copy2(p,dst/p.name)
        archive.append({'original':str(p),'published':str((dst/p.name).relative_to(R)),'bytes':p.stat().st_size})
jwrite(R/'evidence/v08/atlas-cold-115/phase2/replay-source/source-map.json',{
    'recordedAt':datetime.now(timezone.utc).isoformat(),
    'method':'Copy the already frozen six-file first delivery and six-file candidate without source changes.',
    'reviewFrozenAt':'2026-12-06T22:37:00Z','files':archive,
    'reviewUnchanged':True,'newIndependentScore':None})
write_new('docs/reviews/v08/atlas-cold-115/phase2/REPLAY.md',"""# Repair Bench — frozen source replay

The independent reviewer authored this bicycle-club workspace from an ordinary request and chose the notes-focus improvement. The original Phase2 judgment, first-delivery record, failures and complete native evidence remain unchanged.

The exact six-file [first delivery](../../../../../evidence/v08/atlas-cold-115/phase2/replay-source/first-delivery/) and [candidate](../../../../../evidence/v08/atlas-cold-115/phase2/replay-source/candidate/) are now included in this repository. [Source locations](../../../../../evidence/v08/atlas-cold-115/phase2/replay-source/source-map.json) map the original work directories to these copies.

From a repository checkout, serve either source directory as the document root:

~~~bash
python3 -m http.server 24280 --directory evidence/v08/atlas-cold-115/phase2/replay-source/candidate
~~~

Open http://127.0.0.1:24280/ and use the native backup/restore controls with the original fictional fixture. The recorded local run includes the complete native transfer, first delivery, chosen refinement, actual text enlargement, source-preserving browser capture, and a whole-browser/runtime offline restart.

The reviewer built and assessed this separate experiment. Its final package answers are No / Yes / Conditional for universal specialist removal, autonomous operational-web improvement, and novice world-class output. No independent numerical grade is assigned to this new experiment.

[Original complete review](../phase2.md) · [Native and browser evidence](../../../../../evidence/v08/atlas-cold-115/phase2/)
""")

data=json.loads((R/'docs/cases/product-data.js').read_text().strip().removeprefix('export const cases =').strip().removesuffix(';'))
assert sum(len(c['views']) for c in data)==442
a=next(c for c in data if c['id']=='atlas')
pairs=[]
specs=[
 ('session-1440x960-normal','Training controls · 1440 × 960'),
 ('session-390x844-normal','Mobile training controls · 390 × 844'),
 ('session-320x568-2x','Aligned training values · 320 × 568 · 2× text'),
 ('session-390x480-2x','Short-phone training values · 390 × 480 · 2× text'),
 ('expanded-title-320x568-2x','Complete expanded title · 320 × 568 · 2× text')]
dest=R/'docs/cases/products/atlas/v08/iteration-120'
assert not dest.exists();dest.mkdir(parents=True)
for n,(key,label) in enumerate(specs,1):
    before=f'evidence/v08/atlas-evolution-120/before-{key}.png'
    after=f'evidence/v08/atlas-evolution-120/after-{key}.png'
    size=Image.open(R/before).size
    assert size==Image.open(R/after).size
    paths={}
    for phase,src in [('before',before),('after',after)]:
        target=dest/f'{n:02d}-{phase}.png';shutil.copy2(R/src,target)
        paths[phase]=str(target.relative_to(R/'docs/cases'))
    pairs.append(dict(id=f'atlas-evolution120-{n:02d}',label=label,width=size[0],height=size[1],
      description=label,beforeRevision='Actual integrated Atlas112',
      afterRevision='Atlas120 initial layout freeze; final selector-scope follow-up recorded separately',
      note='Same complete native workload, viewport and actual text enlargement. These primary images belong to the initial120 layout freeze. The final deployed120 narrows every new grid selector to weight/reps rows; its mixed weight/time/reps native follow-up and exact captures are separate. Full content and original failures remain available.',
      originalBefore=before,originalAfter=after,**paths))
a['views']=pairs+a['views']
a.update(report='products/atlas/v08/iteration-120/README.md',
 afterCommit='Four frontend files integrated; actual typecheck/build exit 0; published 2026-12-06T22:40:10Z without restarting the backend',
 changes=['Open the complete exercise catalogue directly after adding the first movement.',
          'Move notes into the existing session heading and align enlarged weight, reps and RPE.',
          'Keep complete long titles visible while reducing excess inset and preserving real control sizes.'],
 checks=['The complete original20 records,60 timestamps,two full notes and ten sets survive fresh native transfer and whole-browser/runtime offline reopening.',
         'At320×568 with2× text,the first set’s lowest control moves from y573.33 to406.39; its values align on one row.',
         'The final native mixed weight/time/reps row preserves35kg,30seconds,12reps and RPE7 after keyboard entry,Save and Reload.'],
 iteration='Full exercise discovery, aligned enlarged training and more room for the actual session.',
 review='Cold115 freezes integrated112 at95/100 under its own rubric. Evolution120 addresses its four findings and has separate complete before/after and actual deployment evidence. A new independent review operates the deployed120 build; no score is substituted here.',
 capture='Five new primary pairs retain the exact Atlas120 initial layout freeze and complete original native workload. Final selector-scope follow-up images are separately linked; all442 historical pairs remain versioned.',
 defaultViews=dict(desktop='atlas-evolution120-01',phone='atlas-evolution120-02'))
a['evidence']=[
 dict(label='Atlas120 actual frontend integration and deployment',href='../reviews/v08/atlas-evolution-120/ACTUAL.md'),
 dict(label='Atlas120 complete before/after and follow-up',href='../reviews/v08/atlas-evolution-120/report.md'),
 dict(label='Final mixed weight/time/reps selector follow-up',href='../reviews/v08/atlas-evolution-120/followup-results.json')]+a['evidence']
assert sum(len(c['views']) for c in data)==447
edit('docs/cases/product-data.js','export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
write_new('docs/cases/products/atlas/v08/iteration-120/README.md',"""# Training Atlas120 — usable enlarged training and complete exercise discovery

Five primary pairs compare the exact same full native workload before and after the initial120 layout freeze: desktop training, normal phone, two enlarged-phone sizes, and the full expanded title.

The final source then narrows every added grid selector to the same weight/reps predicate. This preserves mixed weight/time/reps rows. That bounded follow-up has its own actual native keyboard operation, screenshots, measurements and source patch; the primary matrix is not relabelled as a new final capture.

At320×568 with2× text,the first set’s lowest control moves from y573.33 to406.39. At390×480 it moves from484.69 to383.20. Complete expanded-title content ends at499.98 rather than844.67. Normal-phone first-row position increases24–32px to retain distinct44px targets; desktop stays stable.

The four actual frontend files are integrated and published at2026-12-06T22:40:10.583009Z. The actual project’s typecheck and production build pass, and the public browser loads the new entry without page errors. Backend process, database and configuration are unchanged.

[Complete report and original failures](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-evolution-120/report.md) · [Actual publication](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-evolution-120/ACTUAL.md) · [Final selector follow-up](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-evolution-120/followup-results.json) · [Original independent95/100 for112](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-115/phase1.md)
""")

for rel,zh in [('README.md',False),('README.zh-TW.md',True)]:
    s=(R/rel).read_text()
    old=next(l for l in s.splitlines() if l.startswith('| Training Atlas |'))
    row=('| Training Atlas | Evolution120 已上線：直接顯示完整動作庫，筆記併入既有標頭，放大文字後的重量／次數／RPE 同列對齊。320×568 的2倍文字畫面中，首組最低控制項由y573.33上移至406.39；完整長標題保留。20筆原生資料、60個時間欄位與兩篇長筆記通過全新還原和整個瀏覽器／runtime關閉後離線重開。 | [前後對比、完整原生操作與部署](docs/cases/products/atlas/v08/iteration-120/README.md) |' if zh else '| Training Atlas | Evolution120 is deployed: complete exercise discovery, notes in the existing heading, and aligned enlarged weight/reps/RPE. At320×568 with2× text,the first set’s lowest control moves from y573.33 to406.39. Complete long titles,20 native records,60 timestamps and both long notes survive fresh transfer and whole-browser/runtime offline reopening. | [Matched views, complete native operations and deployment](docs/cases/products/atlas/v08/iteration-120/README.md) |')
    s=s.replace(old,row,1).replace('442 paired views','447 paired views').replace('442 組前後對比','447 組前後對比')
    heading='## 競品比較與獨立判斷' if zh else '## Comparison and independent judgment'
    start=s.index(heading);end=s.find('\n## ',start+len(heading))
    assert end>start
    if zh:
        section="""## 競品比較與獨立判斷

| 最近一次獨立操作的版本 | 原始分數 | Reviewer 的判斷 |
| --- | ---: | --- |
| [Training Atlas112](docs/reviews/v08/atlas-cold-115/phase1.md) | 95/100 | 世界級 Yes |
| [Kanso105](docs/reviews/v08/kanso-cold-106/phase1.md) | 93/100 | 世界級 Yes |
| [Stillwork45](docs/reviews/v08/ordinary-cold-117/phase1.md) | 17/20 | 日常採用 Yes；世界級 No |
| [頁邊書店8](docs/reviews/v08/ordinary-cold-117/phase1.md) | 18/20 | 日常採用與世界級 Yes |
| [MANRI11](docs/reviews/v08/ordinary-cold-117/phase1.md) | 19/20 | 日常採用與世界級 Yes |

每位 reviewer 先封存自己的準則，再操作完整介面、自己建立資料，最後才閱讀 Skill 與競品。分數保留原始尺度，對應當時實際操作的版本。Atlas120與Kanso113的後續修改有各自的原生重播及部署紀錄。

最新 [Atlas115 套件審查](docs/reviews/v08/atlas-cold-115/phase2.md) 對「卸載全部九個專項 Skill／自主進化產品／新手做出世界級成果」回答 **No／Yes／Conditional**，並願意將 Productive UI 作為營運型網站唯一啟用的設計指令。它自行製作的 Repair Bench 保留11筆完整原生紀錄及22個時間欄位；手機筆記編輯區由340px增加至701.7px。[首次成品、改善版與重跑方式](docs/reviews/v08/atlas-cold-115/phase2/REPLAY.md)。

該次實作發現外部CDP瀏覽器的擷取尺寸會記成null。[Skill121的實際修正](docs/reviews/v08/skill-evolution-121/README.md) 改讀頁面真正的1440×817尺寸；一般1440×960視窗保持一致，完整原生筆記與離線擷取皆保留。

較早的Kanso99與Atlas100選擇單一Skill；ordinary103回答No／Conditional／Conditional，Kanso106回答Conditional／Yes／Conditional。各次理由、九個官方來源比較與失敗紀錄均在[完整審查紀錄](docs/reviews/v08/README.md)。

原始基準保留11組×3次嘗試、30份輸出與3次Stitch依賴不可用。獨立視覺審查36看過66張桌面／手機圖後，將三份Productive UI首次輸出合計排在11組之首，81.75/100；下一組76.47。原始任務失敗與後續修正分開記錄。

[操作原始benchmark](https://susuky.github.io/productive-ui/arena/) · [比較方法與結果](https://susuky.github.io/productive-ui/compare/) · [獨立視覺審查](docs/reviews/v08/visual-cold-36/README.md) · [三次獨立生成的原始結果](docs/arena/release31/README.md)
"""
    else:
        section="""## Comparison and independent judgment

| Most recently independently operated input | Original score | Reviewer’s judgment |
| --- | ---: | --- |
| [Training Atlas112](docs/reviews/v08/atlas-cold-115/phase1.md) | 95/100 | World-class Yes |
| [Kanso105](docs/reviews/v08/kanso-cold-106/phase1.md) | 93/100 | World-class Yes |
| [Stillwork45](docs/reviews/v08/ordinary-cold-117/phase1.md) | 17/20 | Daily Yes; world-class No |
| [頁邊 bookshop8](docs/reviews/v08/ordinary-cold-117/phase1.md) | 18/20 | Daily and world-class Yes |
| [MANRI11](docs/reviews/v08/ordinary-cold-117/phase1.md) | 19/20 | Daily and world-class Yes |

Each fresh reviewer freezes its rubric, operates the complete interface with its own data, and seals the UI judgment before reading the Skill or competitors. Scores retain their original scales and exact operated versions. Atlas120 and Kanso113 have separate subsequent native replay and actual publication records.

The latest [Atlas115 package review](docs/reviews/v08/atlas-cold-115/phase2.md) answers **No / Yes / Conditional** to uninstalling all nine specialists, autonomous product evolution, and novice world-class output. It adopts Productive UI as its sole active design instruction for operational web products. Its independently authored Repair Bench preserves11 complete native records and22 timestamp fields; the normal-phone notes editor grows from340px to701.7px. [First output, refinement and source replay](docs/reviews/v08/atlas-cold-115/phase2/REPLAY.md).

That experiment identifies a real capture bug: an external CDP browser records a null viewport. [The operated Skill121 correction](docs/reviews/v08/skill-evolution-121/README.md) reads the actual1440×817 page dimensions, keeps configured1440×960 dimensions unchanged, and preserves the complete native note in live and offline captures.

Earlier Kanso99 and Atlas100 choose sole-skill adoption; ordinary103 answers No / Conditional / Conditional and Kanso106 answers Conditional / Yes / Conditional. Their individual reasons, nine official-source comparisons and original failures remain in the [complete review register](docs/reviews/v08/README.md).

The original benchmark retains11 arms×3 attempts,30 outputs and three Stitch dependency-unavailable attempts. Independent visual review36 inspects all66 desktop/phone images and ranks the three Productive UI first outputs first of11 groups at81.75/100; the next group scores76.47. Original task failures and later repairs remain separate.

[Operate the original benchmark](https://susuky.github.io/productive-ui/arena/) · [Comparison method and results](https://susuky.github.io/productive-ui/compare/) · [Independent visual review](docs/reviews/v08/visual-cold-36/README.md) · [Three independent generation records](docs/arena/release31/README.md)
"""
    s=s[:start]+section+s[end:];edit(rel,s)

reg=(R/'docs/reviews/v08/README.md').read_text()
reg=reg.replace('## Latest sealed product observations and actual published successors','## Earlier product observations and publication119',1)
reg=reg.replace('## Latest package judgment and integrated catalog correction','## Earlier package judgment and catalog correction114',1)
head="""## Latest frozen product and package observations

| Exact independently operated input | Original score | Daily adoption | World-class under its own rubric |
| --- | ---: | --- | --- |
| [Training Atlas112](atlas-cold-115/phase1.md) | 95/100 | Yes | Yes |
| [Kanso105](kanso-cold-106/phase1.md) | 93/100 | Yes | Yes |
| [Stillwork45](ordinary-cold-117/phase1.md) | 17/20 | Yes | No |
| [頁邊 bookshop8](ordinary-cold-117/phase1.md) | 18/20 | Yes | Yes |
| [MANRI11](ordinary-cold-117/phase1.md) | 19/20 | Yes | Yes |

Ordinary117 seals its own20-point rubric and all UI judgments before reading the Skill or source. Every native hard gate passes: complete workspace/documents, reservations/catalogue and inquiry records retain original IDs, order, relations, timestamps and multilingual strings after fresh transfer and whole-browser offline reopening. Native TXT, complete EML and its attachment remain exact. Remaining deductions concern Stillwork's first composition and separated transfer discovery, a long-token preview, and short enlarged bookshop/photography chrome. They remain attached to17/18/19.

[Atlas115 Phase2](atlas-cold-115/phase2.md), frozen2026-12-06T22:37:00Z, answers **No / Yes / Conditional** for universal nine-specialist removal, autonomous operational-web evolution, and novice world-class output. It would use Productive UI as the sole active operational-web design instruction. Its own Repair Bench experiment retains11 complete native records and22 timestamps through fresh native transfer and a whole-browser/runtime offline restart. The first delivery and chosen refinement now have [exact public source and replay instructions](atlas-cold-115/phase2/REPLAY.md). Its self-assessed experiment receives no substituted independent numerical grade.

The observed external-CDP null viewport is corrected in [Skill121](skill-evolution-121/README.md): real1440×817 dimensions become explicit, configured1440×960 stays unchanged, and full native content survives capture and offline reopening. This subsequent correction does not alter the frozen115 verdict.

[Atlas120](atlas-evolution-120/ACTUAL.md) is integrated and deployed in the actual product. It addresses complete exercise discovery, header inset, enlarged set alignment and complete long titles. The initial layout matrix and final mixed weight/time/reps selector follow-up retain separate exact sources, native operations and failures. [Kanso113](kanso-evolution-113/INTEGRATION.md) remains the published writing/attachment refinement. New cold reviews operate these successors separately.

The six-product catalogue contains **447 paired views**: five new explicitly labelled Atlas120 primary pairs and all442 historical pairs. [Operate the catalogue](../../cases/) · [Publication124](release-checks/integration-124/README.md)

"""
reg=reg.replace('# v0.8 review and iteration record\n\n','# v0.8 review and iteration record\n\n'+head,1)
edit('docs/reviews/v08/README.md',reg)

s=(R/'docs/compare/index.html').read_text()
start=s.index('<section><h2>Latest operated product reviews.')
end=s.index('</section>',start)+len('</section>')
section="""<section><h2>Latest operated product reviews.</h2><p>Fresh reviewers seal their own rubrics and UI judgments before reading the Skill, prior reports or competitors. Every score stays attached to its exact operated input and original scale.</p><div class="table-wrap"><table><thead><tr><th>Frozen input</th><th>Original score</th><th>Reviewer judgment</th></tr></thead><tbody>
<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-106/phase1.md">Kanso actual integrated105</a></td><td>93/100</td><td>World-class Yes</td></tr>
<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-115/phase1.md">Training Atlas actual integrated112</a></td><td>95/100</td><td>World-class Yes</td></tr>
<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-117/phase1.md">Stillwork45</a></td><td>17/20</td><td>Daily Yes; world-class No</td></tr>
<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-117/phase1.md">頁邊 bookshop8</a></td><td>18/20</td><td>Daily and world-class Yes</td></tr>
<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-117/phase1.md">MANRI11</a></td><td>19/20</td><td>Daily and world-class Yes</td></tr></tbody></table></div>
<p>Ordinary117 passes complete native transfer, original timestamps, TXT/EML delivery and whole-browser offline reopening in all three products. Its first-composition, transfer discovery, long-token preview and short enlarged-dialog deductions remain public. Atlas120 addresses the four115 findings and is deployed with separate source, native replay and actual publication evidence; Kanso113 repairs the106 findings and offline CSV download failure.</p>
<p>The latest <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-115/phase2.md">Atlas115 package review</a> answers <strong>No / Yes / Conditional</strong> to uninstalling all nine specialists, autonomous product evolution, and novice world-class output. It adopts the sole active design instruction for operational web products. Its own Repair Bench preserves11 complete records and22 timestamps; the phone notes editor grows from340px to701.7px. Its exact first and refined sources are published.</p>
<p>That experiment’s null-viewport capture finding has a separately operated <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-121/README.md">Skill121 correction</a>. Earlier Yes and Conditional adoption judgments, every original rubric, official-source comparison and failed attempt remain in the full register.</p>
<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md">Full review register</a> · <a href="../cases/">447 matched real-product views</a> · <a href="../work/">Explore the working examples</a></p></section>"""
s=s[:start]+section+s[end:];edit('docs/compare/index.html',s)

shutil.copy2(R/'evidence/v08/atlas-evolution-120/after-session-1440x960-normal.png',R/'docs/work/assets/atlas120.png')
s=(R/'docs/work/index.html').read_text()
assert 'assets/atlas112.png' in s
s=s.replace('assets/atlas112.png','assets/atlas120.png',1)
s=s.replace("Training Atlas keeps today's workout and actual daily records together","Training Atlas keeps complete exercise names and aligned native training values in one working session",1)
edit('docs/work/index.html',s)
patch=[]
for rel,(before,after) in changes.items():
    patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'publication124.patch').write_text(''.join(patch))
jwrite(E/'publication124-source.json',dict(recordedAt=datetime.now(timezone.utc).isoformat(),files=list(changes),beforeViews=442,afterViews=447,addedViews=5,historicalViewsRetained=True,atlas120PrimaryFreezeExplicit=True,atlas115Phase2=['No','Yes','Conditional'],ordinary117={'stillwork45':'17/20','bookshop8':'18/20','photography11':'19/20'},archivedExperimentFiles=len(archive),activeReviewsExcluded=['kanso118','atlas123','ordinary122']))
print('PUBLICATION124_SOURCE_READY',len(changes),447,len(archive),flush=True)
