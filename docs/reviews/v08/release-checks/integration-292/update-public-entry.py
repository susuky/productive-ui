from pathlib import Path
import json,re,html
root=Path('/home/nvidia/ping/productive-ui');d=root/'docs/reviews/v08/release-checks/integration-292';e=root/'evidence/v08/release-checks/integration-292'
rows=[('Training Atlas278 · cold287','76/100','Conditional','No'),('Kanso278 · cold287','83/100','Conditional','No'),('Stillwork284 · cold290','8.7/10','Yes','No'),('借物所284 · cold290','8.6/10','Yes','No'),('Morrow284 · cold290','9.0/10','Yes','No'),('MANRI284 · cold290','8.6/10','Yes','No'),('Frame284 · cold290','8.9/10','Yes','No'),('頁邊284 · cold290','8.6/10','Yes','No'),('履修所288 · cold291','88.9/100','Yes','No'),('Cue286 B · cold289','8.36/10','Yes','No')]
mdrows='\n'.join('| '+' | '.join(x)+' |' for x in rows)
links='[Six products290](docs/reviews/v08/ordinary-cold-290/VERDICT-SEALED.md) · [Atlas/Kanso287](docs/reviews/v08/actual-cold-287/VERDICT.md) · [Shoe291](docs/reviews/v08/shoe-cold-291/VERDICT-SEALED.md) · [Cue A/B289](docs/reviews/v08/cue-cold-289/INDEPENDENT-REVIEW.md)'
english='''Fresh290 operated all six complete284 workspaces. All six earn daily adoption after native import, actual ordinary work, whole browser/server closure, offline reopening, fresh restoration and genuine new work. Their remaining findings concern enlarged-text vertical efficiency, secondary controls and customer-document presentation. Each score below belongs to its exact source and the reviewer's original scale.

| Exact reviewed input | Score | Daily use | World-class decision |
|---|---:|---|---|
'''+mdrows+'\n\n'+links+'''.

The shorter Skill285 receives **8.84/10** from fresh286: primary and sole-Skill adoption Yes, autonomous improvement Yes, novice world-class acceptance No. [Sealed Skill judgment](docs/reviews/v08/novice-cold-286/SKILL-VERDICT.md) · [Nine official-source comparisons](docs/reviews/v08/novice-cold-286/OFFICIAL-ADOPTION-COMPARISON.md).

Atlas/Kanso287 retains its final native-export browser failures. [Unchanged-source replay293](docs/reviews/v08/export-diagnosis-293/RESULTS.md) completes four native downloads over two whole restarts using separately spawned installed Chrome. Complete work survives; the original scores remain sealed.

'''
chinese='''全新290操作六個284完整工作區，原生匯入、日常工作、關閉瀏覽器與後端、離線重開、全新環境還原及真正新增工作均完成，六個產品都獲得日常採用 Yes。尚待改善的是大字體垂直效率、次要控制，以及交給客人的文件呈現。下表保留確切受評來源與各評審的原評分尺度。

| 確切受評版本 | 分數 | 願意日用 | 世界級判定 |
|---|---:|---|---|
'''+mdrows+'\n\n'+links+'''。

精簡後的 Skill285 獲全新286評為 **8.84／10**：主要採用、只裝此 Skill、自主改善皆為 Yes；無設計背景做出世界級產品的判定為 No。[封存的 Skill 判定](docs/reviews/v08/novice-cold-286/SKILL-VERDICT.md) · [九個官方來源的比較](docs/reviews/v08/novice-cold-286/OFFICIAL-ADOPTION-COMPARISON.md)。

Atlas／Kanso287 保留最後原生匯出時的瀏覽器失敗。[來源未改的293重播](docs/reviews/v08/export-diagnosis-293/RESULTS.md) 改以外部啟動的已安裝 Chrome，兩次完整重開共完成四個原生下載。完整工作內容保留，原評分維持封存。

'''
for filename,heading,new,summary in [('README.md','## Independent reviews',english,'Earlier264/279 judgments and original inputs'),('README.zh-TW.md','## 獨立審查',chinese,'較早264／279的判定與原始受評版本')]:
 p=root/filename;s=p.read_text();start=s.index(heading)+len(heading);end=s.index('<details>',start);old=s[start:end].strip();s=s[:start]+'\n\n'+new+'<details>\n<summary>'+summary+'</summary>\n\n'+old+'\n\n</details>\n\n'+s[end:]
 marker='## Improve the product through use' if filename=='README.md' else '## 從實際使用中自主改進'
 addition=('[Current complete-work comparison284](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-284/):206 original screenshots accompany direct inquiry-to-tracking, accepted Save-to-quote sequencing, complete customer quotation and enlarged-text working surfaces. [Cue295](https://susuky.github.io/productive-ui/reviews/v08/cue-refinement-295/) brings the first unfinished task on a390px phone from y1297.22 to y304.75 with full content retained.\n\n' if filename=='README.md' else '[目前六產品完整比較284](https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-284/) 保留206張原始畫面，實作詢問後直接追蹤、儲存後正確接續報價、完整客戶報價及大字體工作區。[Cue295](https://susuky.github.io/productive-ui/reviews/v08/cue-refinement-295/) 在390px手機將第一個未完成任務由y1297.22移到y304.75，完整內容均保留。\n\n')
 s=s.replace(marker,addition+marker,1);p.write_text(s)
# One current machine-readable entry. Historical reports retain their original text.
(root/'docs/llms.txt').write_text((d/'llms-current.txt').read_text())
p=root/'docs/evidence/index.html';s=p.read_text();bodyrows=''.join('<tr>'+''.join('<td>'+html.escape(cell)+'</td>'for cell in row)+'</tr>'for row in rows)
latest='''<section id="reviews-287-291"><h2>Current independent results.</h2><p>Fresh reviewers sealed their own criteria before opening these exact products. All six284 products earn daily adoption after complete native work, cold/offline return, fresh import and genuinely new saved records. Their remaining findings concern enlarged-text vertical efficiency, secondary controls and customer-document presentation.</p><div class="table-wrap"><table><thead><tr><th>Exact input</th><th>Score</th><th>Daily</th><th>World-class</th></tr></thead><tbody>'''+bodyrows+'''</tbody></table></div><p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-290/VERDICT-SEALED.md">Six-product290</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-287/VERDICT.md">Atlas/Kanso287</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/shoe-cold-291/VERDICT-SEALED.md">Shoe291</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/cue-cold-289/INDEPENDENT-REVIEW.md">Cue A/B289</a></p><p><strong>Skill285:8.84/10.</strong> Fresh286 chooses primary and sole-Skill adoption and observes autonomous improvement; novice world-class acceptance is No. <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-286/SKILL-VERDICT.md">Sealed Skill judgment</a> · <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-286/OFFICIAL-ADOPTION-COMPARISON.md">Nine official-source comparisons</a>.</p><p><a href="../reviews/v08/export-diagnosis-293/RESULTS.md">Unchanged-source native export293</a> completes four downloads across two complete browser/backend restarts. The complete142-record Atlas and17-note Kanso work survives. The original287 Chrome failures and scores remain sealed.</p><p><a href="../reviews/v08/ordinary-refinement-284/">Six-product native comparison284</a> · <a href="../reviews/v08/actual-refinement-278/">Atlas/Kanso278</a> · <a href="../reviews/v08/shoe-refinement-288/">Shoe288</a> · <a href="../reviews/v08/cue-refinement-295/">Cue295</a>.</p></section>'''
pattern=r'(<section id="reviews-264-279">.*?</section>)';assert len(re.findall(pattern,s,re.S))==1
s=re.sub(pattern,lambda m:latest+'<details><summary>Earlier264/279 judgments and exact inputs</summary>'+m.group(1)+'</details>',s,count=1,flags=re.S)
newcitations=['ordinary-cold-290/VERDICT-SEALED.md','actual-cold-287/VERDICT.md','shoe-cold-291/VERDICT-SEALED.md','cue-cold-289/INDEPENDENT-REVIEW.md','novice-cold-286/SKILL-VERDICT.md']
def update_schema(m):
 data=json.loads(m.group(1))
 if data.get('@type')=='CollectionPage':
  data['citation']=['https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+x for x in newcitations]+data.get('citation',[])
 return '<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False,separators=(',',':'))+'</script>'
s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',update_schema,s,flags=re.S);p.write_text(s)
(e/'public-entry-update.json').write_text(json.dumps({'files':['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html'],'latestReviews':[287,289,290,291],'skillReview':286,'historicalJudgmentsPreserved':True,'llmsBytes':(root/'docs/llms.txt').stat().st_size,'formalApplicationsWritten':False},indent=2)+'\n')
print('Updated four public entry documents')
