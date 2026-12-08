from pathlib import Path
from bs4 import BeautifulSoup
import json
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-275'
E=R/'evidence/v08/release-checks/integration-275'
backup=E/'before279-status';backup.mkdir(exist_ok=False)
rows=[
('Training Atlas262 · cold264','89/100','Yes','No'),
('Kanso262 · cold264','95/100','Yes','Yes'),
('Stillwork276 · cold279','9.2/10','Yes','Yes'),
('頁邊277 · cold279','9.3/10','Yes','Yes'),
('MANRI277 · cold279','8.9/10','No','No'),
('Frame277 · cold279','5.9/10','No','No'),
('借物所276 · cold279','9.2/10','Yes','Yes'),
('Morrow277 · cold279','9.1/10','Yes · internal production','No')]
headings={'README.md':'| Exact reviewed input | Score | Daily use | World-class decision |','README.zh-TW.md':'| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |'}
for name in headings:
    p=R/name;t=p.read_text();(backup/name).write_text(t)
    zh=name!='README.md'
    start=t.index('全新264與271評審' if zh else 'Fresh264 and271 sealed')
    stop=t.index('\n\n另一位全新建置者' if zh else '\n\nA fresh novice',start)
    previous=t[start:stop].strip()
    intro=('全新279先封存標準，再操作276／277的完整資料。Stillwork、借物所與頁邊通過該評審的世界級門檻；Frame在儲存中按報價會無聲失效，依事前規則封頂5.9／10。慢日的新增詢問需繞經移轉選單，日常採用為No。下表保留各份報告的原評分尺度。' if zh else 'Fresh279 sealed its rubric before operating the complete276/277 workspaces. Stillwork, Borrowed and the bookshop meet that reviewer’s world-class rule. Frame silently drops an enabled quote request during saving and receives the presealed5.9/10 cap; MANRI’s indirect intake flow receives daily adoption No. The table keeps each report’s original score scale.')
    table=headings[name]+'\n|---|---:|---|---|\n'+'\n'.join('| '+' | '.join(row)+' |' for row in rows)
    links=('[六產品279原始判定](docs/reviews/v08/ordinary-cold-279/VERDICT.md) · [事前標準](docs/reviews/v08/ordinary-cold-279/RUBRIC.md) · [Atlas／Kanso264](docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md)。' if zh else '[Original six-product279 verdict](docs/reviews/v08/ordinary-cold-279/VERDICT.md) · [Presealed rubric](docs/reviews/v08/ordinary-cold-279/RUBRIC.md) · [Atlas/Kanso264](docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md).')
    continuity=('六個產品的完整關閉、離線先開啟、全新環境匯入與真正新增工作都完成，原有紀錄、草稿、原圖與歷史均保留。Morrow尚缺面向客人的報價輸出；初期操作失敗及稍後成功結果均保留在同一份判定。' if zh else 'All six complete whole-browser/server restart, offline first navigation, fresh import and genuinely new saved work with existing records, drafts, originals and history retained. Morrow still lacks customer-facing quote output. Initial failed actions and later successful attempts remain in the same verdict.')
    summary='較早264／271判斷及其確切受評版本' if zh else 'Earlier264/271 judgments and exact inputs'
    t=t[:start]+intro+'\n\n'+table+'\n\n'+links+'\n\n'+continuity+'\n\n<details>\n<summary>'+summary+'</summary>\n\n'+previous+'\n\n</details>\n'+t[stop:]
    t=t.replace('新的279正在操作獨立276／277候選，目前未替它指派結果。','279對獨立276／277的封存結果已列在上表。').replace('New279 operates the separate276/277 candidate sources; its result is not assigned here.','The sealed279 results for276/277 appear above.')
    p.write_text(t)
p=R/'docs/evidence/index.html';t=p.read_text();(backup/'evidence-index.html').write_text(t)
s=BeautifulSoup(t,'html.parser');old=s.select_one('#reviews-264-271');assert old
html='<section id="reviews-264-279"><h2>Use the whole product. Keep the first result.</h2><p>Fresh279 operated the complete276/277 workspaces under its own presealed rubric. All six preserve full work through cold/offline return, fresh import and genuinely new saved work. Stillwork, Borrowed and the bookshop meet its world-class rule.</p><table><thead><tr><th>Exact input</th><th>Score</th><th>Daily</th><th>World-class</th></tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+cell+'</td>' for cell in row)+'</tr>' for row in rows)+'</tbody></table><p>Frame’s enabled quote action silently fails during saving: its original5.9/10 cap is retained. MANRI’s new inquiry requires a round trip through Transfer; daily adoption is No. Morrow needs customer-facing quote output. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-279/VERDICT.md">Full sealed279 verdict</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-279/RUBRIC.md">Presealed rubric</a>.</p></section>'
old.insert_before(BeautifulSoup(html,'html.parser'))
details=s.new_tag('details');summary=s.new_tag('summary');summary.string='Earlier264/271 judgments and exact inputs';details.append(summary);old.wrap(details)
t=str(s).replace('New279 reviews276/277 independently.','Fresh279 sealed the276/277 results below, including the first failed quote action.')
p.write_text(t)
p=R/'docs/reviews/v08/README.md';t=p.read_text();(backup/'review-index.md').write_text(t)
line='\n## Sealed279 — complete276/277 work\n\n[Independent verdict](ordinary-cold-279/VERDICT.md) · [Presealed rubric](ordinary-cold-279/RUBRIC.md) · [Scores](ordinary-cold-279/SCORES.json). Stillwork9.2, Borrowed9.2 and 頁邊9.3/10 meet this reviewer’s world-class rule. Morrow9.1 lacks customer quote output; MANRI8.9 is not adopted for daily intake; Frame5.9 applies the presealed primary-operation cap after an enabled quote request was silently dropped during saving. All six complete full native cold/offline/fresh import and next new work with original content, drafts, media and history retained.\n\n'
pos=t.index('\n');t=t[:pos]+line+t[pos:];t=t.replace('New279 judges276/277 separately.','Sealed279 judges276/277 separately, as linked above.');p.write_text(t)
p=R/'docs/llms.txt';t=p.read_text();(backup/'llms.txt').write_text(t)
pos=t.index('\n');t=t[:pos]+'\n\nLatest sealed six-product review: https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-279/VERDICT.md . Exact276/277 scores /10: Stillwork9.2, Borrowed9.2, Bookshop9.3 (world-class Yes); Morrow9.1 (customer quote missing), MANRI8.9 (daily adoption No), Frame5.9 (silent quote request while saving; presealed cap). Complete original work survives all six cold/offline/fresh/new-work journeys.\n'+t[pos:];t=t.replace('New279 judges276/277 separately.','Fresh279 sealed its separate276/277 verdict.');p.write_text(t)
p=D/'RESULTS.md';t=p.read_text();t=t.replace('The fresh279 review operates276/277 with its own rubric and no builder history; it is outside this completed publication scope.','The fresh279 review sealed276/277 with its own rubric and no builder history: Stillwork9.2, Borrowed9.2 and Bookshop9.3/10 are world-class Yes; Morrow9.1 lacks customer quote output; MANRI8.9 is daily adoption No; Frame5.9 applies its presealed primary-operation failure cap after a silent quote request during saving. Full original work passes all six cold/offline/fresh/new-work journeys. Its original verdict and failures are included.');t=t.replace('separate unfinished candidates','separate candidates');p.write_text(t)
p=E/'completed-batch-status.json';j=json.loads(p.read_text());j['closedReviewScopes'].append('279');j['pendingExcluded'].remove('279');j['latest279Scores']=rows[2:];p.write_text(json.dumps(j,indent=2)+'\n')
print('Sealed279 original outcomes published in five entry points; earlier scores retained.')
