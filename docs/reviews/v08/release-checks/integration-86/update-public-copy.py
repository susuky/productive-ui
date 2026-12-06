from pathlib import Path
import re,json
R=Path('/home/nvidia/ping/productive-ui')
base='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'
rows=[
 ('Training Atlas actual integrated78','95','Yes','Yes','atlas-cold-82/ui-verdict.frozen.md'),
 ('Kanso actual integrated77','89','Yes','No','kanso-cold-83/phase1-frozen-verdict.md'),
 ('Stillwork41','86','Yes','No','ordinary-cold-88/phase1-frozen-scores.json'),
 ('頁邊 bookshop4','92.5','Yes','No','ordinary-cold-88/phase1-frozen-scores.json'),
 ('MANRI7','92','Yes','No','ordinary-cold-88/phase1-frozen-scores.json')]
table='\n'.join('| ['+a+']('+e+') | '+b+'/100 | '+c+' | '+d+' |' for a,b,c,d,e in rows)
intro='''## Latest sealed UI observations: Atlas82, Kanso83 and ordinary88

| Frozen input actually operated | Score | Daily adoption | World-class |
| --- | ---: | --- | --- |
'''+table+'''

Each reviewer began without prior conversation history, declared its rubric and operated the frozen UI before reading the skill, old reports or competitors. Atlas82 uses its declared world-class gate; Kanso83 requires90, while ordinary88 requires95 and at least18 in each20-point dimension. The scores remain attached to these exact inputs and rubrics.

Atlas82 preserves12 complete records and all substantive fields through fresh native transfer. Kanso83 preserves7 complete notes and13902 final characters, including their notebook, tag and link relationships. Ordinary88 preserves full original multilingual content, linked documents and ten loaded photography images after whole-browser offline reopening;45 enlarged states measure13168 non-root elements at the exact doubled text size.

Atlas82 and Kanso83 select Productive UI as the default workflow for ordinary product work and retain specialist alternatives for selected work. The complete package judgments remain in their own reports. Ordinary88's UI score is sealed independently of its package assessment.

Observed deductions drive separately versioned work: Atlas's short training header, floating coach and restore copy; Kanso's mobile identity, overview density, excerpts and enlarged search; ordinary products' menu bounds, action discoverability and long-content completion states.

[Atlas82 package judgment](atlas-cold-82/skill-assessment.md) · [Kanso83 package judgment](kanso-cold-83/phase2-skill-and-official-comparators.md) · [Ordinary88 frozen UI findings](ordinary-cold-88/findings.md)

## Earlier sealed observations: ordinary81

| Frozen input | Score | Daily adoption | World-class under its declared rubric |
| --- | ---: | --- | --- |
| Stillwork40 |94/100|Yes|Yes|
| 頁邊 bookshop3 |95/100|Yes|Yes|
| MANRI6 |94/100|Yes|Yes|

[Ordinary81 sealed UI verdict](ordinary-cold-81/ui-verdict.sealed.md) · [Package assessment and subsequent source correction](ordinary-cold-81/skill-assessment.md)

'''
p=R/'docs/reviews/v08/README.md';s=p.read_text();marker='## Latest independent UI observations: ordinary71, Kanso72 and Atlas73';assert marker in s;s=s.replace(marker,intro+'## Earlier independent UI observations: ordinary71, Kanso72 and Atlas73',1);p.write_text(s)
htmlrows=''.join('<tr><td><a href="'+base+e+'">'+a+'</a></td><td>'+b+'</td><td>'+c+'</td><td>'+d+'</td></tr>' for a,b,c,d,e in rows)
section='''<section><h2>Latest operated product reviews.</h2><p>Fresh reviewers sealed these UI judgments before reading the skill, prior reports or competitors. Every score belongs to the exact operated input and its preregistered rubric.</p><div class="table-wrap"><table><thead><tr><th>Frozen input</th><th>Score</th><th>Daily adoption</th><th>World-class</th></tr></thead><tbody>'''+htmlrows+'''</tbody></table></div><p>Atlas82 preserves twelve complete native records; Kanso83 preserves seven complete notes and13,902 final characters. Ordinary88 completes full multilingual editing, native delivery and fresh import, then reopens all three products offline after closing the whole browser. Its45 enlarged states measure13,168 non-root elements at exactly twice their original text size.</p><p>Atlas82 and Kanso83 choose Productive UI as the default product workflow and retain selected specialist alternatives. Every deduction, original failure and previous score remains in the review register. The working gallery presents current implementations, and the reports state their actual review and execution scope.</p><p><a href="'''+base+'''README.md">Full review register</a> · <a href="../cases/">419 matched real-product views</a> · <a href="../work/">Explore the working examples</a></p></section>'''
p=R/'docs/compare/index.html';s=p.read_text();s,n=re.subn(r'<section><h2>Latest operated product reviews\.</h2>[\s\S]*?</section>',lambda _:section,s,count=1);assert n==1;p.write_text(s)
p=R/'README.md';s=p.read_text().replace('Six-product catalogue: 414 paired views','Six-product catalogue: 419 paired views')
s=s.replace('[Use the working products](https://susuky.github.io/productive-ui/)','[Explore ten working examples](https://susuky.github.io/productive-ui/work/)')
marker='## Real products, continued improvement'
addition='''## More forms of working output

The [work gallery](https://susuky.github.io/productive-ui/work/) opens ten distinct products: bookshops, a photography studio, writing and team workspaces, daily training, a volunteer planner and image tools. Search or filter the gallery, then operate the product.

The same skill also handles [authored HTML/SVG diagrams](skills/productive-ui/references/editorial-diagram.md) with source-preserving geometry checks, and a [native screen plus rendered walkthrough](https://susuky.github.io/productive-ui/reviews/v08/screen-handoff-86/). The latter includes complete inputs, React Native source, an offline browser preview, actual transfer evidence and a16-second Remotion video.

[Operated Oil UI reference study](docs/reviews/v08/release-checks/integration-80/reference-study.md) records the visual and interaction decisions reused in the gallery and daily products.

'''
assert marker in s;s=s.replace(marker,addition+marker,1)
needle='## Three ordinary requests, three working products'
s=s.replace(needle,'[Latest sealed UI observations and exact inputs](docs/reviews/v08/README.md) include Atlas78 at95, Kanso77 at89, and Stillwork41 / 頁邊4 / MANRI7 at86 /92.5 /92. Their specific deductions are retained with the completed workflows and subsequent implementations.\n\n'+needle,1)
p.write_text(s)
p=R/'docs/studies/plain-brief-bookshop/index.html';s=p.read_text().replace('href="refinement-3/"','href="refinement-4/"').replace('refinement-3/bookshop-refinement-3-offline.zip','packages/bookshop-refinement-4-offline.zip')
s=s.replace('src="../../assets/bookshop-59/shelf-desktop.png" width="1440" height="1000"','src="../../work/assets/bookshop4.jpg" width="1440" height="960"')
s,n=re.subn(r'<p>Latest refinement:[\s\S]*?</p>','<p>Current refinement4 makes the reservation destination explicit, brings catalogue management into the existing toolbar and preserves full bilingual book identity. The complete local download passes native transfer and whole-browser offline reopening. <a href="'+base+'ordinary-evolution-84/REPORT.md">Matched alternatives and complete native replay</a>.</p>',s,count=1);assert n==1;p.write_text(s)
p=R/'skills/productive-ui/references/quality-frontier.md';s=p.read_text();s+='''

## Inspect opened controls at the narrow boundary

Open the menus, disclosures and dialogs used in the actual task at the short phone size and doubled text. Check the visible action bounds against the viewport and their clipping ancestors. A document can keep its normal scrollWidth while an absolutely positioned menu extends beyond its left edge. Read-only auditInterface reports popup-control-outside-viewport for visible controls in an opened popup; inspect the corresponding screenshot and operate the action. The Stillwork41 narrow-document-menu observation is retained with its exact before/after audit output in the release86 integration evidence.
''';p.write_text(s)
print(json.dumps({'updated':['review register','comparison','README','bookshop current entry','quality frontier'],'historicalVerdictsUnchanged':True}))
