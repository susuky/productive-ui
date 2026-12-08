import json,re
from pathlib import Path
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-273'
paths=['README.md','README.zh-TW.md','docs/evidence/index.html','docs/reviews/v08/README.md','docs/llms.txt']
for name in paths:
    p=R/name;out=E/'before-status'/name;out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(p.read_bytes())
en="""[Atlas and Kanso262](https://susuky.github.io/productive-ui/reviews/v08/actual-refinement-262/) adds **18 native pairs**: paired desktop workouts, discoverable originals, distinct long-title search results and complete import counts. All 91 Atlas records/three originals and 12 Kanso notes/10 originals plus the unfinished capture/file survive native transfer and continued work.

[Five-product267 comparison](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-267/comparison.html) adds **20 native pairs**. The bookshop brings its first shelf 58px earlier and preserves separate unfinished book edits; Stillwork, MANRI, Frame and Borrowed refine their existing working surfaces. Original long content and media are retained. These 38 pairs have their own sources and sit alongside the retained 503-pair catalogue.

"""
zh="""[Atlas 與 Kanso262](https://susuky.github.io/productive-ui/reviews/v08/actual-refinement-262/) 新增 **18 組原生對照**：桌面並排訓練、直接找到原始附件、可區分的同名長標題搜尋結果，以及完整匯入數量。Atlas 的 91 筆紀錄與三份原檔、Kanso 的 12 篇筆記與十份原檔，加上未完成輸入及其附件，均完成原生移轉與後續編輯。

[五產品267對照](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-267/comparison.html) 新增 **20 組原生對照**。頁邊第一排書架提前 58px，每本書各自保留未完成編輯；Stillwork、慢日、Frame 與借物所精修既有工作畫面。完整長文與原圖均保留。這 38 組有各自的來源，原有 503 組目錄也繼續保留。

"""
for name,heading,block in [('README.md','## Improve the product through use',en),('README.zh-TW.md','## 從實際使用中自主改進',zh)]:
    p=R/name;text=p.read_text();assert text.count(heading)==1;text=text.replace(heading,block+heading,1)
    lines=text.splitlines()
    for i,line in enumerate(lines):
        if line.startswith('|') and 'ordinary-refinement-246/HANDOFF.md' in line:
            replacement='ordinary-refinement-265/HANDOFF.md' if 'Morrow' in line else 'ordinary-polish-267/HANDOFF.md'
            lines[i]=line.replace('ordinary-refinement-246/HANDOFF.md',replacement)
        if line.startswith('|') and 'borrowed-evolution-243/' in line:
            lines[i]=lines[i].replace('reviews/v08/borrowed-evolution-243/','reviews/v08/ordinary-polish-267/comparison.html')
    text='\n'.join(lines)+'\n'
    text=text.replace('[Latest native before/after]','[Refinement246 before/after]').replace('The latest integration preserves','Integration254 preserves')
    marker='[Six-product cold260]' if name=='README.md' else None
    qualification=("\n**Bookshop follow-up267:** continued work exposed a cross-book draft loss in the earlier246 source: saving another book cleared the unfinished new book.267 repairs ownership per book. The original draft, two simultaneous pending edits, fresh restoration, later saves and independent discard all pass native replay. The original cold260 score stays attached to its original input. [Failure, fix and complete evidence](docs/reviews/v08/ordinary-polish-267/HANDOFF.md). New264/271 reviews of262/267 are in progress; these implementations have no new independent score yet.\n\n" if name=='README.md' else "\n**頁邊267後續發現：** 舊246版本在儲存另一本書時會清掉未完成的新書草稿。267改為每本書各自保留草稿；原始草稿、兩份同時未完成的編輯、全新環境還原、後續儲存與各自取消，均通過原生操作。cold260原分數繼續附在當時的來源版本。[原始失敗、修正及完整證據](docs/reviews/v08/ordinary-polish-267/HANDOFF.md)。262/267正在接受新的264/271獨立評審，目前未替新版指派分數。\n\n")
    table_end=text.find('| 借物所256 · cold260')
    assert table_end>=0
    point=text.index('\n',table_end)+1
    text=text[:point]+qualification+text[point:]
    p.write_text(text)
register=R/'docs/reviews/v08/README.md';text=register.read_text();lead=text.split('\n',1)[0]
block="""## Integrated262/267 and publication263

- [Atlas/Kanso262 comparison](actual-refinement-262/):18 native pairs,20 source changes, exact preimages and patches. Complete91-record/three-original Atlas and12-note/ten-original Kanso workflows retain unfinished work through native transfer and subsequent saves.
- [Five-product267 comparison](ordinary-polish-267/comparison.html):20 pairs and18 integrated source targets across Stillwork, Bookshop, MANRI, Frame and Borrowed. All65 source preimages matched before integration.
- [Bookshop267 draft repair](ordinary-polish-267/HANDOFF.md): the older246 source lost the unfinished new-book draft while saving another book. Original failure exports remain; per-book draft ownership passes the original legacy input, simultaneous drafts, fresh restore, subsequent saves and independent discard. The earlier260 score is unchanged.
- Fresh264 operates frozen262; fresh271 operates frozen267 and Morrow265. Their independent scores are not assigned by this integration.
- [Published263](release-checks/integration-263/PUBLISHED.md): exact899dccfa commit, three original workflows green,252 public files/eight installed files matched.
- [Integration273 source and native scope](release-checks/integration-273/RESULTS.md).

"""
register.write_text(text.replace(lead+'\n',lead+'\n\n'+block,1))
p=R/'docs/llms.txt';text=p.read_text();marker='## Sealed observations258–266 and refinements259/265/268'
block="""## Integrated work262/267

- [Atlas and Kanso262](https://susuky.github.io/productive-ui/reviews/v08/actual-refinement-262/):18 matched native pairs; independent runnable copies, paired desktop workout controls, original attachment discovery, distinct search previews and committed import quantities.20 changed source files and exact patches are public. Formal applications remain read-only.
- [Five products267](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-267/comparison.html):20 native pairs; source integrated into the public Stillwork, Bookshop, MANRI, Frame and Borrowed entries.65 preimages matched before18 target updates.
- [Bookshop267 continuity repair](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-polish-267/HANDOFF.md): later native work found a cross-book draft loss in older246 source. Per-book draft ownership preserves the original unfinished new book alongside another pending edit through fresh restoration, later saves and independent discard. The older260 review remains unchanged.
- New264/271 reviews operate262/267 and Morrow265. No new independent score is assigned yet.
- [Published263](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-263/PUBLISHED.md): all three originalCI workflows passed;252 public files and8 installed Skill files matched exact899dccfa source after original Pages transforms.

"""
assert text.count(marker)==1;text=text.replace(marker,block+marker,1)
text=text.replace('refinement254.','refinement267.').replace('refinement246, retaining date refinement233.','refinement267, retaining date refinement233.').replace('and quotes; refinement246.','and quotes; refinement267.').replace('saved drafts; refinement256.','saved drafts; refinement267.')
p.write_text(text)
p=R/'docs/evidence/index.html';text=p.read_text();marker='<section id="current-products">'
block="""<section id="refinement-262-267"><h2>Continue the real work.</h2><p><strong>38 new native pairs</strong> accompany the latest source changes. Every comparison keeps the complete original content.</p><ul><li><a href="../reviews/v08/actual-refinement-262/"><strong>Atlas and Kanso262 · 18 pairs</strong></a> — paired desktop workouts, direct original-file discovery, distinct previews for identical long titles and actual import counts. Atlas restores91 records/three originals; Kanso restores12 notes/ten originals plus the unfinished capture and its file. Both continue with another saved edit.</li><li><a href="../reviews/v08/ordinary-polish-267/comparison.html"><strong>Five products267 · 20 pairs</strong></a> — the bookshop shelf moves58px earlier, Stillwork clarifies its mobile mode, MANRI exposes the studio in its existing navigation, Frame shows the neutral original and full filename, and Borrowed separates tool identity from its complete accessories.</li><li><strong>Bookshop draft ownership repaired.</strong> Later work found that the older246 source cleared an unfinished new book while saving another book.267 preserves each book’s pending edit. The original failure exports and complete legacy/multiple-draft restoration, next saves and independent discard are retained. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-polish-267/HANDOFF.md">Native failure and repair</a>.</li></ul><p>Fresh264/271 reviews are operating the new sources. Earlier scores below remain attached to their exact versions. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-263/PUBLISHED.md">Published263: three originalCI workflows,252 public files and8 installed files verified</a>.</p></section>"""
assert text.count(marker)==1;text=text.replace(marker,block+marker,1).replace('<h2>Integrated work and native comparisons.</h2>','<h2>Integrated work through257.</h2>',1)
p.write_text(text)
(E/'status-publication.json').write_text(json.dumps({'paths':paths,'newNativePairs':38,'retainedCataloguePairs':503,'sourceVersions':['Atlas262','Kanso262','Stillwork267','Bookshop267','MANRI267','Frame267','Borrowed267','Morrow265'],'priorScoresUnchanged':True,'newReviews':'264/271 in progress','bookDraftFailureAndFixDisclosed':True},indent=2)+'\n')
print(json.dumps({'publishedEntries':len(paths),'newNativePairs':38,'priorScoresUnchanged':True}))
