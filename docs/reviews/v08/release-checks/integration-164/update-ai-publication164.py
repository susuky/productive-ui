"""Publish the observed Productive UI release164 case and its small implementation lesson."""
from pathlib import Path
import json, shutil, subprocess
pui=Path('/home/nvidia/ping/productive-ui')
ai=Path('/home/nvidia/ping/ai-discoverability')
d=pui/'docs/reviews/v08/release-checks/integration-164'
e=pui/'evidence/v08/release-checks/integration-164'
# Locate the actual integration directory already used by the completed observer.
if not (e/'live/verification.json').exists():
    candidates=list((pui/'evidence/v08').glob('*164/live/verification.json'))
    assert len(candidates)==1, candidates
    e=candidates[0].parent.parent
if not (d/'verify-live-publication.py').exists():
    candidates=list((pui/'docs/reviews/v08').glob('*164/verify-live-publication.py'))
    assert len(candidates)==1, candidates
    d=candidates[0].parent
status=subprocess.run(['git','status','--porcelain'],cwd=ai,capture_output=True,text=True,check=True).stdout
assert not status,status
case=ai/'examples/productive-ui/publication-164'
assert not case.exists(),case
case.mkdir()
record=json.loads((e/'live/verification.json').read_text())
assert record['passed'] and len(record['installedFiles'])==7 and len(record['publicFilesAndReports'])==8 and len(record['browserViews'])==6
assert record['mainCommit']=='0dd9732eb47cbe5796131c9017df07fb93b65bb7'
static_path=d/'static-case-render.json'
if not static_path.exists():static_path=e/'static-case-render.json'
static=json.loads(static_path.read_text())
assert static['before']['hasCurrentChange'] is False and static['after']['hasCurrentChange'] is True
copies=[
(e/'live/verification.json','live-verification.json'),
(static_path,'static-case-render.json'),
(e/'release164-workflows-final.json','release-workflows.json'),
(e/'case-static-before.html','case-initial-before.html'),
(e/'case-static-after.html','case-initial-after.html'),
(d/'verify-live-publication.py','verify-live-publication.py'),
(pui/'scripts/render-case-index.mjs','render-case-index.mjs'),
]
for source,target in copies:
    assert source.is_file(),source
    shutil.copyfile(source,case/target)
for name in ['compare-1440.jpg','compare-390.jpg','evidence-1440.jpg','evidence-390.jpg','work-1440.jpg','work-390.jpg']:
    source=e/'live'/name
    assert source.is_file(),source
    shutil.copyfile(source,case/name)
(case/'README.md').write_text("""# Productive UI — publication 164

**The public catalogue now exposes its current case in the first HTTP response. Seven installed Skill files, eight public source/download deliveries, and six desktop/phone views were verified against the released source.**

[Productive UI release 0dd9732e](https://github.com/susuky/productive-ui/commit/0dd9732eb47cbe5796131c9017df07fb93b65bb7) was inspected at **2026-12-07 07:05:10 UTC**, as recorded by the [live observer](live-verification.json). [Publication 154](../publication-154/README.md) retains the preceding observation and its original download-observer failure.

## The concrete discoverability defect

The interactive catalogue had advanced to Atlas 153 and Kanso 155, while its initial HTML still described older cases. The existing static renderer was rerun against the current catalogue. The original metadata and the interactive product/view controls were preserved.

| Same catalogue inspection | Before | After |
| --- | ---: | ---: |
| Main-content characters without JavaScript | 2,374 | 2,366 |
| Current case change in initial HTML | No | Yes |
| Current validation text in initial HTML | Not asserted | Yes |
| Initial report destination | Older case | Atlas 153 |
| Interactive Kanso selection | Existing interface | Kanso 155, short viewport |

The [original initial HTML](case-initial-before.html), [updated initial HTML](case-initial-after.html), [direct rendering observation](static-case-render.json), and [existing renderer](render-case-index.mjs) preserve the inputs and result. The smaller character count accompanies a more current answer. Freshness was established by checking the actual case text, checks and report destination.

The published HTTP response then supplied the Atlas 153 report and image, plus an ordinary Kanso 155 source link with scripts disabled. The actual Kanso selector still opened its corresponding current image.

## Public operation and delivered files

The [full observation](live-verification.json) preserves every requested URL, byte count, metadata value and browser result:

- Seven installed files returned HTTP 200 and matched their complete local source bytes: the Skill entry, interaction, brand-production, frontend-engineering and layout references, the design-catalog script and the Hallmark license.
- Eight public deliveries include llms.txt, shared CSS, the current Stillwork cover, three complete sealed reports, the initial catalogue HTML and the actual Bookshop 12 download.
- The browser clicked the published Bookshop download anchor. The resulting ZIP was **567,128 bytes**, completely equal to the released archive. The Pages build points that anchor to the archive stored at the exact Git revision.
- Comparison, evidence and work pages were operated at **1440×960** and **390×844**. All six observations returned HTTP 200 with no page errors or root horizontal overflow. The phone comparison table remained within its viewport.

The comparison page exposes the original **Kanso 159 review: 83.86/100, daily adoption Yes, first sight Yes, sustained world-class No**. Atlas, Stillwork, Bookshop and MANRI retain the scores belonging to their separately named reviewed builds. Updated screenshots do not relabel an earlier score as a new review.

| Page | Desktop | Phone |
| --- | --- | --- |
| Comparison | [Screenshot](compare-1440.jpg) | [Screenshot](compare-390.jpg) |
| Evidence | [Screenshot](evidence-1440.jpg) | [Screenshot](evidence-390.jpg) |
| Work | [Screenshot](work-1440.jpg) | [Screenshot](work-390.jpg) |

[The executed live observer](verify-live-publication.py) records the release-specific assertions and real download action. Its paths refer to the Productive UI checkout where it ran. Run it there after inspecting and updating the intended revision; the preserved source records this observation exactly.

## Publication

All three workflows completed successfully at the exact release revision. The [original workflow response](release-workflows.json) retains the full records.

- [Check — 47767430427](https://github.com/susuky/productive-ui/actions/runs/47767430427)
- [Publish site — 47767430405](https://github.com/susuky/productive-ui/actions/runs/47767430405)
- [Publish install branch — 47767430520](https://github.com/susuky/productive-ui/actions/runs/47767430520)

## Search and AI outcomes

This release made no new Google result-page query. The [last completed ordinary-result observation](../google-browser-observation.json) contains eight organic entries with the owned targets absent. Subsequent challenge observations remain attached to their original records. The position-one target remains unmet. No new AI answer citation was observed.

The [publication 114 crawl](../publication-114/README.md) keeps its original 21-route/12-page scope, zero findings, 162 discovered URLs and 150 unvisited URLs. This release performed the narrower live operations above.

## Reusable Skill change

Regenerate initial evidence HTML whenever its source catalogue or cited result changes. Compare the current claim and destination in the raw response or JavaScript-disabled page with the interactive view, then operate the controls and download on the published page. Keep the change in the existing build; preserve the initial metadata and historical reports.

Google's [JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), reopened during this work, describes separate crawl/render/index stages and the value of server-rendered content for consumers that do not execute JavaScript. The case's freshness check is a practical consequence of maintaining two presentations of the same evidence.
""")
impl=ai/'skills/ai-discoverability/references/implementation.md'
old=impl.read_text()
needle="When serializing a local browser render, preserve deployment-relative links or use the actual public origin."
assert old.count(needle)==1
addition="When the underlying catalogue or cited result changes, regenerate its initial HTML in the same release. Compare the current claim, validation text and report destination in the raw response or JavaScript-disabled page with the interactive version. Previously generated HTML can remain readable while describing an older result; inspect the actual answer and links when checking freshness.\n\n"
impl.write_text(old.replace(needle,addition+needle))
sources=ai/'skills/ai-discoverability/references/sources.md'
s=sources.read_text()
needle="Bing response directives and transition dates rechecked **2026-12-06 UTC**."
assert s.count(needle)==1
sources.write_text(s.replace(needle,needle+" Google JavaScript rendering guidance reopened **2026-12-07 UTC** for the publication164 freshness check."))
en=ai/'README.md'
s=en.read_text()
start="The [Productive UI live case]"
para=next(p for p in s.split('\n\n') if p.startswith(start))
replacement="The [Productive UI live case](examples/productive-ui/README.md) retains its baseline and every observation. Its [latest public record](examples/productive-ui/publication-164/README.md) repairs stale initial catalogue HTML, operates comparison, evidence and gallery at desktop/phone widths, and verifies seven installed Skill files and eight complete source/download deliveries. The actual case text and report links now agree across initial HTML and the interactive view; all three release workflows succeeded. [Publication 154](examples/productive-ui/publication-154/README.md) preserves the previous checks. The [earlier 21-route and 12-page crawl](examples/productive-ui/publication-114/README.md) retains 0 findings, 162 discovered URLs and 150 unvisited under its original scope. The last completed direct Google page contains 8 organic entries with the owned targets absent; later verification pages contain no ordered result list."
en.write_text(s.replace(para,replacement))
zh=ai/'README.zh-TW.md'
s=zh.read_text()
para=next(p for p in s.split('\n\n') if p.startswith('[Productive UI 正式網站案例]'))
replacement="[Productive UI 正式網站案例](examples/productive-ui/README.md)保留基線與每輪觀察。[最新公開紀錄](examples/productive-ui/publication-164/README.md)修正初始 HTML 的過期案例，實際操作比較頁、證據頁與作品集的桌面／手機版，核對 7 個正式 Skill 檔案及 8 份完整公開來源／下載交付。初始 HTML 與互動頁的案例內容、驗證文字和報告連結已一致，三項發布 CI 均成功。[Publication 154](examples/productive-ui/publication-154/README.md)保留前一輪檢查。[前一輪 21 條路徑與 12 頁爬取](examples/productive-ui/publication-114/README.md)保留原本 0 項 finding、162 個已發現網址與 150 個未訪問的範圍。最近一次完整 Google 結果含 8 筆自然搜尋，兩個目標皆未出現；後續驗證頁沒有可記錄的排序列表。"
zh.write_text(s.replace(para,replacement))
index=ai/'examples/productive-ui/README.md'
s=index.read_text()
para=next(p for p in s.split('\n\n') if p.startswith('**Latest observation:**'))
replacement="**Latest observation:** [Release164: current initial catalogue HTML, six desktop/phone views, seven complete installed Skill files and eight source/download deliveries](publication-164/README.md). [Release154](publication-154/README.md), [release114's route/crawl](publication-114/README.md), [release91](publication-91/README.md) and [release70](publication-70/README.md) retain their exact inputs and observations."
index.write_text(s.replace(para,replacement))
print(json.dumps({'case':str(case),'copiedFiles':len(copies)+6,'sourceCommit':record['mainCommit'],'installedFiles':7,'publicDeliveries':8,'browserViews':6,'skillImplementationChanged':True,'newRankingObservation':False},indent=2))
