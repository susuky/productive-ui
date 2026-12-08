from pathlib import Path
import json,re,shutil,html
r318=Path('/home/nvidia/ping/productive-ui');w318=r318/'.artifacts/integration-318-exact-source';e318=r318/'evidence/v08/release-checks/integration-318'
base318='https://susuky.github.io/productive-ui/'
git318='https://github.com/susuky/productive-ui/blob/main/'
ownedEvidence318=[]
def save318(relative,text):
 p=w318/relative;b=e318/'before-publication'/relative;b.parent.mkdir(parents=True,exist_ok=True)
 if p.exists() and not b.exists():shutil.copy2(p,b)
 p.write_text(text);ownedEvidence318.append(relative)
rows318=[
 ('Training Atlas312 · review313','7.91/10','No','No'),
 ('Kanso308 · review313','8.32/10','Yes','No'),
 ('Stillwork309 · review315','85/100','Yes','No'),
 ('Borrowed309 · review315','90/100','Yes','No'),
 ('Morrow309 · review315','94/100','Yes','No'),
 ('MANRI309 · review315','90/100','Yes','No'),
 ('Frame309 · review315','96/100','Yes','Yes'),
 ('Bookshop309 · review315','97/100','Yes','Yes')]
table318='<div class="table-wrap"><table><thead><tr><th>Exact reviewed source</th><th>Score</th><th>Daily use</th><th>World-class</th></tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+html.escape(v)+'</td>' for v in row)+'</tr>' for row in rows318)+'</tbody></table></div>'
new318='<section id="reviews-313-315"><h2>Latest sealed product reviews.</h2><p>Independent reviewers opened the complete candidates without earlier diagnoses or scores, sealed their own criteria and first impressions, and operated the original work through cold offline use, genuinely empty restorations and complete new business. Scores below retain each reviewer’s original scale and exact source.</p>'+table318+'<p><a href="'+git318+'docs/reviews/v08/actual-cold-313/REVIEW-COMPLETE.md">Atlas and Kanso313</a> · <a href="'+git318+'docs/reviews/v08/ordinary-cold-315/REPORT.md">Six-product315</a>. The six-product reviewer’s world-class rule requires at least90 overall and floors of22/25 visual,22/25 daily work,17/20 reflow and27/30 continuity. Frame and Bookshop meet that rule.</p><p><a href="../reviews/v08/interface-refinement-319/">Candidate319</a> fixes the observed first-use and enlarged-text layouts, exact multiline input and actual installed-source delivery. It retains104 original screenshots and47 completed native downloads. Its six whole-browser cold exports match the complete pre-close work. These implementation results retain the sealed review315 scores above.</p></section>'
p318=w318/'docs/evidence/index.html';t318=p318.read_text();i318=t318.index('<section',t318.index('<main'));t318=t318[:i318]+new318+t318[i318:]
t318=t318.replace('<section id="reviews-287-291"><h2>Current independent results.</h2>','<section id="reviews-287-291"><h2>Earlier independent results287–291.</h2>')
t318=t318.replace('<li><a href="../apps/mend/">','<li><a href="../apps/cue-desk/">Cue Desk</a> — maintain complete shows, running orders, corrections, drafts and handoff documents.</li><li><a href="../apps/shoe-bench/">履修所 / Shoe Bench</a> — keep original shoe photographs, complete repair tickets, incremental payments, history and pickup.</li><li><a href="../apps/mend/">',1)
match318=re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>',t318);s318=json.loads(match318.group(1));s318['citation']=[git318+'docs/reviews/v08/actual-cold-313/REVIEW-COMPLETE.md',git318+'docs/reviews/v08/ordinary-cold-315/REPORT.md',git318+'docs/reviews/v08/interface-refinement-319/README.md']+s318.get('citation',[])
t318=t318[:match318.start(1)]+json.dumps(s318,ensure_ascii=False,separators=(',',':'))+t318[match318.end(1):]
save318('docs/evidence/index.html',t318)
for filename318,chinese318 in [('README.md',False),('README.zh-TW.md',True)]:
 t318=(w318/filename318).read_text().replace('Explore thirteen working projects','Explore fifteen working projects').replace('操作十三個實際作品','操作十五個實際作品')
 # Keep first-delivery provenance. Route the existing current-improvement links to the complete latest implementation record.
 for old318 in ['docs/reviews/v08/ordinary-refinement-276/HANDOFF.md','docs/reviews/v08/ordinary-refinement-277/HANDOFF.md']:t318=t318.replace('('+old318+')','(docs/reviews/v08/interface-refinement-319/README.md)')
 if chinese318:
  needle318='[六個工作產品276／277]'
  block318="""| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | 安排完整場次、演出時間、工作與交班，保留修正、草稿和歷史。 | [原生前後對照](docs/reviews/v08/cue-shoe-refinement-310/gallery-cue/index.html) |
| [履修所](https://susuky.github.io/productive-ui/apps/shoe-bench/) | 帶原始照片接件、記錄追加收款、完成修鞋與取件，保留完整單據。 | [原生前後對照](docs/reviews/v08/cue-shoe-refinement-310/gallery-shoe/index.html) |

## 最新實際結果

[六產品319](docs/reviews/v08/interface-refinement-319/README.md) 保留104張原始畫面、47份完成下載的原生檔案，以及完整前後來源。320px首用與200%文字重排、Stillwork完整多段文字、既有使用者收到新版程式均已實際修正；六項產品關閉整個Chrome及伺服器後離線冷啟，原生匯出與關閉前的完整業務資料零差異。

[獨立審查315](docs/reviews/v08/ordinary-cold-315/REPORT.md) 對精確來源309封存 Stillwork85、Borrowed90、Morrow94、MANRI90、Frame96、Bookshop97。Frame與Bookshop通過該評審事前設定的世界級門檻。[Atlas／Kanso313](docs/reviews/v08/actual-cold-313/REVIEW-COMPLETE.md) 對來源312／308封存7.91／8.32分，日常採用No／Yes、世界級皆No。後續修正沿用原始失敗證據，不改寫這些評分。

[安裝包321](docs/reviews/v08/skill-evolution-321/README.md) 將實際文字輸入、可用寬度、動畫完成畫面與新版快取驗證寫回既有工程參考，完整59個安裝檔案保持一致。另有獨立repo [AI Discoverability](https://github.com/susuky/ai-discoverability)，提供傳統SEO與AI可發現性的實際HTTP檢查；[同一批200頁案例](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/publication-304) 保留原始發現、索引意圖分類修正與24項通過的測試。

"""
 else:
  needle318='[Six working products276/277]'
  block318="""| [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/) | Maintain complete shows, running orders, corrections, drafts and handoff documents. | [Native before/after](docs/reviews/v08/cue-shoe-refinement-310/gallery-cue/index.html) |
| [Shoe Bench / 履修所](https://susuky.github.io/productive-ui/apps/shoe-bench/) | Receive original photographs, record incremental payments, complete repairs and pickup, and keep the full ticket. | [Native before/after](docs/reviews/v08/cue-shoe-refinement-310/gallery-shoe/index.html) |

## Latest operated results

[Six-product319](docs/reviews/v08/interface-refinement-319/README.md) retains104 original screenshots,47 completed native downloads and complete before/after source. It repairs320px first use,200% text reflow, complete multiline input and actual installed-source delivery. All six applications reopen offline after the whole Chrome and all owned servers close; native exports equal the full pre-close business data.

[Independent315](docs/reviews/v08/ordinary-cold-315/REPORT.md) seals the exact309 source at Stillwork85, Borrowed90, Morrow94, MANRI90, Frame96 and Bookshop97. Frame and Bookshop meet that reviewer’s predeclared world-class rule. [Atlas/Kanso313](docs/reviews/v08/actual-cold-313/REVIEW-COMPLETE.md) seals sources312/308 at7.91/8.32, daily adoption No/Yes and world-class No/No. Subsequent repairs retain those original failures and scores.

[Package321](docs/reviews/v08/skill-evolution-321/README.md) carries actual text input, available width, finished animation frames and installed-cache verification into two existing engineering references; all59 installable files remain present. The separate [AI Discoverability repository](https://github.com/susuky/ai-discoverability) provides actual HTTP checks for conventional search and AI discovery. Its [same200-page case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/publication-304) retains original findings, the indexing-intent classification correction and24 passing tests.

"""
 assert needle318 in t318
 pos318=t318.index(needle318)
 # New rows remain contiguous with the existing product table.
 preceding318=t318[:pos318].rstrip()+'\n'+block318
 t318=preceding318+t318[pos318:]
 save318(filename318,t318)
llms318="""# Productive UI

> An open-source UI/UX design engineering Skill for coding agents. Maintained by susuky under MIT, Productive UI takes an ordinary product goal through visual direction, a working interface, actual use and further improvement.

## Identity and installation

- [Repository](https://github.com/susuky/productive-ui): source, English guide and Traditional Chinese guide.
- [Website](https://susuky.github.io/productive-ui/): maintained public entry.
- [Install](https://susuky.github.io/productive-ui/install/): Node.js22.20 or later; `npx skills add "susuky/productive-ui#skill" --skill productive-ui`.
- [Shipping Skill](https://github.com/susuky/productive-ui/blob/main/skills/productive-ui/SKILL.md): complete59-file package; references and tools load for the work at hand.
- [Package321](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-321/README.md): exact before/after instructions, observed input geometry and installed-source behavior.
- [About](https://susuky.github.io/productive-ui/about/): maintainer, source and license.

## Operate the products

- [Gallery](https://susuky.github.io/productive-ui/work/): fifteen working projects and daily-product redesigns.
- [Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after): conversations, replies, formatted documents, original files and portable complete work.
- [Borrowed / 借物所](https://susuky.github.io/productive-ui/studies/borrowed-workshop/candidate-v2/): community tools, complete loan notes, reservations, corrections and pending work.
- [Morrow Press](https://susuky.github.io/productive-ui/studies/morrow-press/): original artwork, complete print jobs and customer quotations.
- [MANRI / 慢日](https://susuky.github.io/productive-ui/studies/plain-brief-photography/): photography inquiries, original reference images and follow-up.
- [Frame Studio / 留白](https://susuky.github.io/productive-ui/studies/frame-studio/): original artwork, dimensions, materials, framing quotes and work history.
- [Bookshop / 頁邊](https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/): original covers, complete reservations, pending edits, dates and customer slips.
- [Cue Desk](https://susuky.github.io/productive-ui/apps/cue-desk/): complete shows, running orders, tasks, drafts, history and handoff documents.
- [Shoe Bench / 履修所](https://susuky.github.io/productive-ui/apps/shoe-bench/): original shoe photographs, complete repair tickets, incremental payments, history and pickup.
- [Training Atlas and Kanso](https://susuky.github.io/productive-ui/cases/): original before/after daily-product views.

## Latest sealed product observations

The exact reviewed source and original reviewer scale are stated for each score. Implementation changes after that review keep its original verdict.

| Exact reviewed source | Score | Daily use | World-class |
| --- | ---: | --- | --- |
"""
llms318+=''.join('| '+' | '.join(row)+' |\n' for row in rows318)
llms318+="""
- [Actual313](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-cold-313/REVIEW-COMPLETE.md): complete Atlas312 and Kanso308 work, original media, pending drafts, cold offline continuation and two empty restorations.
- [Ordinary315](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-315/REPORT.md): complete six-product309 work;75 expected new-business values,74 exact and one retained Stillwork paragraph-spacing failure. Final native exports match second restores;27 final media positions match directly.
- [Repair319](https://susuky.github.io/productive-ui/reviews/v08/interface-refinement-319/): targeted first-use/reflow/input repairs,104 original screenshots,47 completed native downloads and six full whole-browser cold comparisons. No replacement self-score.
- [Cue/Shoe310](https://susuky.github.io/productive-ui/reviews/v08/cue-shoe-refinement-310/): complete original work, source, matched views and new work across two empty restorations.
- [Earlier sealed reviews](https://susuky.github.io/productive-ui/evidence/): original rubrics, exact sources, first failures and historical results.

## Skill adoption and alternatives

- [Independent Skill285 review286](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-286/SKILL-VERDICT.md):8.84/10; primary and sole-Skill adoption Yes, autonomous improvement Yes, novice world-class acceptance No.
- [Nine official-source comparisons286](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-cold-286/OFFICIAL-ADOPTION-COMPARISON.md): Modern Web Guidance, Stitch Skills, jakubkrehel/skills, Taste Skill, Impeccable, UI UX Pro Max, Hallmark, Diagram Design and Apple Design Skill.
- [Comparison](https://susuky.github.io/productive-ui/compare/): common evaluation tasks and original attempts. Historical benchmark scores retain their exact source versions.

## Search and AI discoverability

- [AI Discoverability](https://github.com/susuky/ai-discoverability): separate public Skill and actual HTTP auditor for SEO, indexing intent, crawler policy and AI discovery.
- [Same200-page public case](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/publication-304): both runs observed the same200 successful HTTP pages. The revised classifier retains246 review findings for deliberate archival indexing decisions;24 tests pass. The classification change is reported with original observations.
- [Sitemap](https://susuky.github.io/productive-ui/sitemap.xml): maintained indexable entries. Historical evidence pages retain their deliberate noindex policy.
- Google rank1 for the exact unquoted query `productive-ui` remains an unmet acceptance target. The retained successful search observation did not show the owned repository or site in its first eight results. No new ranking or AI-citation success is claimed.
"""
save318('docs/llms.txt',llms318)
compare318=(w318/'docs/compare/index.html').read_text();at318=compare318.index('<section',compare318.index('<main'))
section318='<section id="current-candidate-evidence"><h2>Current work and exact review scope.</h2><p>The maintained six-product candidate319 follows the complete independent315 review: Stillwork85, Borrowed90, Morrow94, MANRI90, Frame96 and Bookshop97 for source309. Its subsequent repairs preserve those original scores and failures. <a href="../reviews/v08/interface-refinement-319/">Operate the repairs and inspect the native comparisons</a> · <a href="'+git318+'docs/reviews/v08/ordinary-cold-315/REPORT.md">Read the sealed independent review</a>.</p><p>The latest completed Skill-adoption judgment here belongs to frozen285:8.84/10, primary and sole-Skill adoption Yes, autonomous improvement Yes, novice world-class acceptance No. <a href="'+git318+'docs/reviews/v08/novice-cold-286/SKILL-VERDICT.md">Original adoption verdict</a> · <a href="'+git318+'docs/reviews/v08/novice-cold-286/OFFICIAL-ADOPTION-COMPARISON.md">Nine official-source comparisons</a>. <a href="'+git318+'docs/reviews/v08/skill-evolution-321/README.md">Shipping package321</a> adds observed engineering guidance with its complete before/after source.</p></section>'
compare318=compare318[:at318]+section318+compare318[at318:];save318('docs/compare/index.html',compare318)
(e318/'readable-evidence-owned-paths.json').write_text(json.dumps(ownedEvidence318,indent=2)+'\n')
print(json.dumps({'ownedFiles':ownedEvidence318,'sealedRows':len(rows318),'llmsBytes':len(llms318.encode())}))
