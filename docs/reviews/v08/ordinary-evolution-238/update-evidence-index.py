"""Refresh the public evidence index from sealed reports and delivered sources."""
from pathlib import Path
from html import escape
import json,re
ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/ordinary-evolution-238'
path=ROOT/'docs/evidence/index.html'
old=path.read_text()
url='https://github.com/susuky/productive-ui/blob/main/'
def link(label,relative):return '<a href="'+url+relative+'">'+escape(label)+'</a>'
def section(text,key):
 start=text.index('<section id="'+key+'">')
 end=text.index('</section>',start)+len('</section>')
 return start,end,text[start:end]
catalog=json.loads((ROOT/'docs/cases/product-data.js').read_text().split('=',1)[1].strip().removesuffix(';'))
pairs=sum(len(item['views']) for item in catalog)
assert pairs==484
scores=json.loads((ROOT/'docs/reviews/v08/ordinary-cold-224/SCORECARDS.json').read_text())
review224='docs/reviews/v08/ordinary-cold-224/PHASE1-SEALED.md'
review236='docs/reviews/v08/actual-cold-236/REVIEW.md'
rows=[
 '<tr><th scope="row">'+link('Training Atlas · frozen 231 / cold236',review236)+'</th><td>85/100</td><td>Yes</td><td>No</td></tr>',
 '<tr><th scope="row">'+link('Kanso · frozen 231 / cold236',review236)+'</th><td>84/100</td><td>Yes</td><td>No</td></tr>',
]
for item in scores['products'].values():
 rows.append('<tr><th scope="row">'+link(item['name']+' · frozen1840bc / cold224',review224)+'</th><td>'+str(item['rounded_total'])+'/100</td><td>'+('Yes' if item['daily_use_ready'] else 'No')+'</td><td>'+('Yes' if item['world_class'] else 'No')+'</td></tr>')
latest_reviews='<section id="current-reviews"><h2>Latest sealed product judgments.</h2><p>Each reviewer fixed their own rubric before operating the input shown. Scores retain that input and rubric. Later implementation results appear in the current-release section above.</p><div class="ref-review-results"><table class="ref-comparison ref-current-reviews"><thead><tr><th scope="col">Exact operated input</th><th scope="col">Score</th><th scope="col">Daily use</th><th scope="col">World-class</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table></div><p>Cold236 operated both daily products without product-source, Skill or previous-score exposure. Cold224 operated five full native workspaces; Bookshop\'s closed-Monday pickup was its failed business-state gate. The subsequent Bookshop233, four-product238 and actual239 corrections keep their own source and operated evidence.</p><p>'+link('Cold236: ordinary tasks, screenshots, complete transfer and cold offline continuation',review236)+' · '+link('Cold224: every score, original input and finding',review224)+'</p></section>'
current_products='''<section id="current-products"><h2>Current integrated products.</h2>
<p>The six-product viewer retains <strong>'''+str(pairs)+''' matched pairs</strong>. The latest eight pairs show actual239 Training Atlas and Kanso against the same complete 231 native inputs. Earlier views keep their original version labels.</p>
<ul>
<li><strong>Training Atlas239</strong> — plain recorded-set counts beside the existing complete plan; the matched native flow moves from 11/12 to 12/12 checks. All 91 original records and three original images remain exact. <a href="../cases/?case=atlas&amp;mode=after">Inspect the current paired views</a> · '''+link('Actual frontend delivery and native comparison','docs/reviews/v08/actual-refinement-239/RESULTS.md')+'''.</li>
<li><strong>Kanso239</strong> — the same desktop workspace shows nine complete note rows instead of five; rows measure 87 px instead of 150 px. Search opens the selected note with title focus. The matched flow passes 7/7 checks, including edit, Save/reload, 390/320 px and enlarged text. <a href="../cases/?case=kanso&amp;mode=after">Inspect the current paired views</a> · '''+link('Exact source and actual deployment','docs/reviews/v08/actual-refinement-239/RESULTS.md')+'''.</li>
<li><strong>Stillwork / MANRI / Morrow / Frame238</strong> — ten matched visual comparisons and eight complete candidate journeys, totaling 210 checks with zero axe findings and page errors. Complete native work, original files and unrelated drafts survive the operated changes. <a href="../reviews/v08/ordinary-evolution-238/">Open the full-size before-and-after gallery</a> · '''+link('Exact source, every attempt and native results','docs/reviews/v08/ordinary-evolution-238/HANDOFF.md')+'''.</li>
<li><strong>Bookshop233</strong> — new and rescheduled pickups use the actual configured opening days and hours. Notes-only edits retain the existing pickup snapshot. Nine native cases and twelve layout cases pass; the refreshed downloadable offline package passes its own nine-case native replay. <a href="../studies/plain-brief-bookshop/refinement-18/">Operate the bookshop</a> · '''+link('Current portable package and replay','docs/reviews/v08/actual-refinement-239/BOOKSHOP-PORTABLE.md')+'''.</li>
</ul>
<p>The published 374e333 release passed all three original repository workflows. Direct public retrieval matched 38 changed website files and four installed Skill files to that release. '''+link('Original workflow observations','evidence/v08/actual-refinement-239/publication-workflows.json')+' · '+link('Public delivery observations','evidence/v08/actual-refinement-239/public-release/normal-1/verification.json')+'''. The four-product238 publication is recorded with its own final commit and public retrieval.</p>
</section>'''
start,end,previous=section(old,'current-products')
archived=previous.replace('id="current-products"','id="earlier-integrated-products"',1).replace('<h2>Current integrated products.</h2>','<h2>Earlier integrated products, through 210.</h2>',1)
archived=archived.replace('current public entries','then-current public entries')
new=old[:start]+current_products+'<details><summary>Earlier product releases and their original evidence</summary>'+archived+'</details>'+old[end:]
start,end,previous=section(new,'current-reviews')
archived=previous.replace('id="current-reviews"','id="previous-product-judgments"',1).replace('<h2>Latest sealed product judgments.</h2>','<h2>Previous sealed product judgments.</h2>',1)
new=new[:start]+latest_reviews+'<details><summary>Previous reviewers, exact versions and original scores</summary>'+archived+'</details>'+new[end:]
old_ai='AI Discoverability main is now public at <a href="https://github.com/susuky/ai-discoverability/commit/9c40969">9c40969</a>.'
new_ai='AI Discoverability 0.2 is public at <a href="https://github.com/susuky/ai-discoverability/commit/2d31b856563c58bf681a560d443d1f0391acfda8">2d31b85</a>. Its <a href="https://github.com/susuky/ai-discoverability/blob/main/docs/reviews/discoverability-cold-219/REVIEW.md">fresh-context review219</a> recommends adoption and reproduces thirteen canonical cases; the shipped correction reads both HTML and HTTP Link canonicals.'
assert old_ai in new
new=new.replace(old_ai,new_ai,1)
match=re.search(r'<script type="application/ld\+json">(.*?)</script>',new,re.S)
assert match
data=json.loads(match.group(1))
citations=[review224,review236,'docs/reviews/v08/actual-refinement-239/RESULTS.md','docs/reviews/v08/ordinary-evolution-238/HANDOFF.md','docs/reviews/v08/actual-refinement-239/BOOKSHOP-PORTABLE.md']
for rel in citations:
 assert (ROOT/rel).is_file(),rel
 if url+rel not in data['citation']:data['citation'].append(url+rel)
new=new[:match.start(1)]+json.dumps(data,separators=(',',':'),ensure_ascii=False)+new[match.end(1):]
assert 'content="index,follow,max-image-preview:large" name="robots"' in new
assert new.count('id="current-products"')==1 and new.count('id="current-reviews"')==1
assert path.read_text()==old
(EV/'evidence-index-before.html').write_text(old)
path.write_text(new)
(EV/'evidence-index-update.json').write_text(json.dumps({'casePairs':pairs,'reviewsAdded':[224,236],'currentActualRelease':239,'ordinarySourceRelease':238,'bookshopSourceRelease':233,'aiDiscoverabilityCommit':'2d31b856563c58bf681a560d443d1f0391acfda8','googleObservationChanged':False,'previousSectionsRetained':True},indent=2)+'\n')
print(json.dumps({'complete':True,'casePairs':pairs,'currentReviews':7,'citationsAdded':len(citations),'googleObservationChanged':False}))
