"""Prepare an explicit, reviewable publication; preserve all sealed inputs and judgments."""
from pathlib import Path
import json, shutil, subprocess, datetime

R = Path('/home/nvidia/ping/productive-ui')
D = R/'docs/reviews/v08/release-checks/skill-integration-347'
E = R/'evidence/v08/release-checks/skill-integration-347'
A = R/'.artifacts/release-checks/skill-integration-347'
for p in (D,E,A): p.mkdir(parents=True, exist_ok=True)
D339=R/'docs/reviews/v08/kanso-cold-339'
E339=R/'evidence/v08/kanso-cold-339'
A339=R/'.artifacts/kanso-cold-339'
(D339/'public-inputs').mkdir(exist_ok=True)
for name in ('new-longform.json','new-longform.txt','import1-new-handoff.json','offline-append.txt'):
    shutil.copy2(A339/name,D339/'public-inputs'/name)
(D339/'PUBLIC-MATERIALS.md').write_text("""# Public native materials for sealed review 339

The original review, sealed verdict and reproduction text are unchanged. Publication 347 adds complete public copies of the actual native ZIP downloads that the sealed report originally listed under its private evidence directory. The copied archives are directly byte-equal to those originals.

| Native archive | Observed role |
|---|---|
| [empty-main-native.zip](../../../../evidence/v08/kanso-cold-339/native-archives/empty-main-native.zip) | First genuinely empty installation |
| [prewrite-native.zip](../../../../evidence/v08/kanso-cold-339/native-archives/prewrite-native.zip) | Complete original reading state before new work |
| [export1.zip](../../../../evidence/v08/kanso-cold-339/native-archives/export1.zip) | Actual pending-sync export with the missing offline paragraph |
| [empty-import1-native.zip](../../../../evidence/v08/kanso-cold-339/native-archives/empty-import1-native.zip) | First empty restoration destination |
| [import1-received.zip](../../../../evidence/v08/kanso-cold-339/native-archives/import1-received.zip) | First complete native received output |
| [export2.zip](../../../../evidence/v08/kanso-cold-339/native-archives/export2.zip) | Complete output after further genuine work |
| [empty-import2-native.zip](../../../../evidence/v08/kanso-cold-339/native-archives/empty-import2-native.zip) | Second empty restoration destination |
| [import2-received.zip](../../../../evidence/v08/kanso-cold-339/native-archives/import2-received.zip) | Second complete native received output |
| [final-native.zip](../../../../evidence/v08/kanso-cold-339/native-archives/final-native.zip) | Full final native output after reading |
| [main-reopened-synced-native.zip](../../../../evidence/v08/kanso-cold-339/native-archives/main-reopened-synced-native.zip) | Same original profile, later synchronized control including the paragraph |

Each ZIP retains its complete workspace.json, document/version binaries and native media members. No business values or media bytes were reduced. The ten native workspace JSON documents contain no password, session, credential, authorization, cookie or access/refresh-token fields. The closed browser profiles and runtime access/session data remain private.

Use the unchanged [reproduction steps](REPRO.md), replacing each private ZIP location with its public native-archives location above. The complete [offline paragraph](public-inputs/offline-append.txt), [long-form JSON](public-inputs/new-longform.json), [long-form text](public-inputs/new-longform.txt) and [second handoff input](public-inputs/import1-new-handoff.json) are included. The exact candidate's [entry guide](../actual-refinement-335/REVIEWER-START.md) and [portable source publication](../release-checks/actual-candidates-341/README.md) provide the complete implementation.

The sealed outcome remains **84/100; daily primary: no; first-view wow: no; world-class: no**. The pending paragraph was recoverable in the original local profile and included after synchronization; the failure was an export performed while the visible work was still waiting to synchronize.
""")
fresh={
'README.md':"""[Skill 342](docs/reviews/v08/skill-evolution-342/README.md) adds **complete offline Apple guidance, searchable brand materials, editable publication diagrams, and focused critique/refinement**. Five complete Apple articles were read online and offline with identical content and no offline network calls. A real diagram retained its native model through editing and SVG/PNG/PDF export; its final checker reported zero problems. The 60-file install includes the tools and focused guidance; project-specific source material is acquired when needed.

| Actual product | Latest operated outcome | Complete source and evidence |
|---|---|---|
| Training Atlas 338 | A 320 px enlarged-text navigation shrank from 225 to 69 px; opening and saving unchanged work preserves its history. All original records and media survived genuine new work, cold offline use and two empty restores. | [Report](docs/reviews/v08/actual-refinement-338/REPORT.md) |
| Silver Room 340 | Same-view Undo/Redo, pending work across independent clients, clear payment and delivery, and a customer artifact whose first photo moved from 556 to 286 px on a 390 px phone. Ten orders, four drafts and 20 originals remain in the complete native output. | [Report](docs/reviews/v08/novice-refinement-340/report.md) |
| Kanso 339 | The independent review scored **84/100** and found that an export made while local work awaited synchronization omitted a visible paragraph. The original profile retained it; the later synchronized export included it. | [Sealed review](docs/reviews/v08/kanso-cold-339/REVIEW.md) · [Complete replay inputs](docs/reviews/v08/kanso-cold-339/PUBLIC-MATERIALS.md) |

Fresh reviewers are operating Atlas 338 and Silver Room 340. Kanso 344 is the first product repair using the frozen 342 Skill; its implementation and subsequent independent review are in progress. The earlier sealed scores remain attached to their exact evaluated versions.

""",
'README.zh-TW.md':"""[Skill 342](docs/reviews/v08/skill-evolution-342/README.md) 加入 **Apple 指引完整離線查閱、品牌素材搜尋、可編輯出版圖表，以及聚焦的批評與精修流程**。5 篇 Apple 完整文章已實際在線上與離線讀取，內容相同，離線沒有發出網路請求。實際圖表保留完整原生模型，修改後產出 SVG／PNG／PDF，最終檢查為零問題。安裝包共 60 檔，包含工具與相關指引；各專案依需要取得來源材料。

| 實際產品 | 最新操作結果 | 完整來源與證據 |
|---|---|---|
| Training Atlas 338 | 320 px 放大文字下，導覽從 225 降至 69 px；開啟及儲存未變更內容保持原歷史。所有原始紀錄與媒體經過真正新工作、全關閉冷離線與兩次空白還原後保留。 | [報告](docs/reviews/v08/actual-refinement-338/REPORT.md) |
| 底片店 340 | 同畫面的 Undo／Redo、獨立裝置未完成工作、收款交付，以及客戶作品頁。390 px 手機的第一張作品從 556 提前至 286 px；完整原生輸出保留 10 筆訂單、4 筆草稿、20 份原檔。 | [報告](docs/reviews/v08/novice-refinement-340/report.md) |
| Kanso 339 | 獨立審查 **84／100**：本機內容待同步時匯出，漏掉畫面已有的一段文字。原 profile 保留原文，完成同步後的對照匯出包含該段。 | [封存審查](docs/reviews/v08/kanso-cold-339/REVIEW.md)・[完整重現輸入](docs/reviews/v08/kanso-cold-339/PUBLIC-MATERIALS.md) |

新的獨立 reviewer 正在操作 Atlas 338 與底片店 340。Kanso 344 是第一個使用凍結版 342 Skill 的產品修復，實作與後續獨立審查正在進行；先前封存分數保留在各自實際受評版本。

"""}
for name,new in fresh.items():
    p=R/name
    s=p.read_text()
    heading='## Latest operated results\n' if name=='README.md' else '## 最新實際結果\n'
    start=s.index(heading)+len(heading)
    end=s.index('<details>',start)
    old=s[start:end].strip()
    saved=E/'source-before'/name
    saved.parent.mkdir(exist_ok=True)
    if not saved.exists(): saved.write_text(s)
    else: raise RuntimeError('Publication README preparation has already run; inspect before repeating')
    insert=s.index('</summary>',end)+len('</summary>')
    p.write_text(s[:start]+'\n'+new+s[end:insert]+'\n\n'+old+s[insert:])
after=R/'docs/reviews/v08/skill-evolution-342/after'
ship=R/'skills/productive-ui'
af={str(p.relative_to(after)):p.read_bytes() for p in after.rglob('*') if p.is_file() and '__pycache__' not in p.parts}
sf={str(p.relative_to(ship)):p.read_bytes() for p in ship.rglob('*') if p.is_file() and '__pycache__' not in p.parts}
assert af==sf, 'shipping Skill differs from frozen 342'
(E/'skill-source-comparison.json').write_text(json.dumps({'fileCount':len(af),'allCompleteFileBytesEqual':True,'method':'direct native file bytes','frozenPackage':'docs/reviews/v08/skill-evolution-342/after'},indent=2)+'\n')
(D/'README.md').write_text("""# Skill and native-product publication 347

This publication ships the frozen 342 Skill and complete 338/340 product candidates, preserves the sealed 339 independent review, and provides all ten actual 339 native ZIP downloads as public replay inputs.

| Material | Entry |
|---|---|
| Complete Skill changes and executed workflows | [Skill 342](../../skill-evolution-342/README.md) |
| Atlas candidate, full originals, cold offline and two empty restores | [Atlas 338](../../actual-refinement-338/REPORT.md) |
| Film-shop candidate, independent clients and customer delivery | [Silver Room 340](../../novice-refinement-340/report.md) |
| Sealed 84/100 Kanso judgment and actual missing pending paragraph | [Review 339](../../kanso-cold-339/REVIEW.md) |
| Complete unmodified native archives and reproduction inputs | [Public 339 materials](../../kanso-cold-339/PUBLIC-MATERIALS.md) |

338 and 340 predate Skill 342. Kanso 344 uses the frozen 342 package for its next repair. The new independent product reviews are underway; this publication does not assign their scores.

The previous deployed revision ab774e1919169538bfc2fc0d9e7e9d687f42d1ff passed all three required workflows. Its targeted public check passed 62 complete byte-equal HTTP responses and four large-download HEAD availability checks (66 total). The earlier broad 295-request observation was superseded and is retained with that status. The IndexNow receipt for the two changed /work/ and /cases/ URLs returned HTTP 200 in run 48205337119.

The install branch is generated from the shipping Skill. Complete benchmark material remains on main. Atlas's unchanged 1 GB exercise-media collection is available from the existing actual-candidates-341 release; this publication does not duplicate that release asset.
""")
roots=[
'docs/reviews/v08/skill-evolution-342','evidence/v08/skill-evolution-342',
'docs/reviews/v08/actual-refinement-338','evidence/v08/actual-refinement-338',
'docs/reviews/v08/kanso-cold-339','evidence/v08/kanso-cold-339',
'docs/reviews/v08/novice-refinement-340','evidence/v08/novice-refinement-340',
'docs/reviews/v08/release-checks/skill-integration-347','evidence/v08/release-checks/skill-integration-347',
'docs/reviews/v08/release-checks/actual-candidates-341','evidence/v08/release-checks/actual-candidates-341',
'evidence/v08/release-checks/skill-forward-337','skills/productive-ui']
paths=[R/'README.md',R/'README.zh-TW.md']
for root in roots:
    for p in (R/root).rglob('*'):
        if p.is_file() and not any(x in p.relative_to(R/root).parts for x in ('private','__pycache__','.git','node_modules','.venv')):
            paths.append(p)
paths=sorted(set(paths))
oversized=[str(p.relative_to(R)) for p in paths if p.stat().st_size>=100_000_000]
assert not oversized, oversized
W=R/'.artifacts/integration-318-exact-source'
for p in paths:
    dest=W/p.relative_to(R);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
selection=[str(p.relative_to(R)) for p in paths]
(A/'selected-paths.json').write_text(json.dumps(selection,indent=2)+'\n')
print(json.dumps({'selectedFiles':len(paths),'totalBytes':sum(p.stat().st_size for p in paths),'shippingFrozenFiles':len(af),'largest':sorted([(p.stat().st_size,str(p.relative_to(R))) for p in paths],reverse=True)[:6]}))
