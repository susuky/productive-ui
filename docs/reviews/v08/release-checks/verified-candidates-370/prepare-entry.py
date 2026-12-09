"""Align the concise public entry with completed, source-bound work."""
from pathlib import Path
import json,re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/verified-candidates-370'
E=R/'evidence/v08/release-checks/verified-candidates-370'
names=['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html']
old={n:(E/'source-before'/n).read_text() for n in names}
for n in names:
 assert (R/n).read_text()==old[n],n+' changed after the owned preimage'
new={}
for name,heading,template in [('README.md','## From a brief to something you can use','readme-body-en.txt'),('README.zh-TW.md','## 從普通需求到實際可用的產品','readme-body-zh-TW.txt')]:
 assert heading in old[name]
 body=(D/template).read_text()
 if name=='README.md':body=body.replace('# From direction to daily use','## From direction to daily use',1)
 new[name]=old[name].split(heading,1)[0]+body
s=old['docs/llms.txt']
s=s.replace('- [Current package 352](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-352/README.md): all 60 installed files, nine complete source changes and actual portable-capture, motion, brand and platform workflows.',
'- [Current package 359](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-refinement-359/README.md): all 60 installed files, exact Apple framework routing, complete editable portable capture and ordinary undo/redo continuation. Independent 361 and 364 assessments are in progress.\n- [Earlier package 352](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-352/README.md): original complete portable-capture, motion, brand and platform cases.')
s=s.replace('## Operate the products\n','''## Operate the products

- [Complete Atlas368](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-368/README.md): unchanged plan inspection retains original drafts; compact phone toolbar reflows under text enlargement. Complete 215 records, four attachments and seven drafts survive actual offline work and two empty native restores.
- [Complete Kanso365](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-365/DELIVERY.md): continuous reading, complete version navigation, native undo/redo after reload, and final 24 notes, 83 versions and 18 attachments. Original full content and pending work survive whole-process offline use and two empty native restores.
- [Complete downloads](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/verified-candidates-370/README.md): source, builds, tools, complete native inputs and replay material.

''',1)
s=s.replace('Its new independent review is in progress.','Its source-bound review361 is sealed at 89/100, daily use Yes and world-class No.',1)
s=s.replace('## Latest published, sealed product observations\n','''## Sealed product observations

- [Atlas358 / review364](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-364/phase1-final.md): 88/100; daily use Yes, first impression quietly impressive and world-class No. Original complete work survives actual use, cold offline continuation and two empty restores. Browser-specific download failures remain recorded.
- [Kanso356 / review361](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-361/phase1-report-sealed.md): 89/100; daily use Yes, world-class No. The full 24-note/81-version/18-attachment review output retains the original 22/69/16 input.
- Subsequent complete candidates Atlas368 and Kanso365 have their own implementation evidence and await new independent judgments.

Earlier source-bound observations:
''',1)
s=s.replace('| Training Atlas349 · review354 | 96/100 | Yes | Yes |','| Training Atlas358 · review364 | 88/100 | Yes | No |')
s=s.replace('| Kanso344 · review353 | 93/100 | Yes | No |','| Kanso356 · review361 | 89/100 | Yes | No |')
s=s.replace('## Skill adoption and alternatives\n','''## Skill adoption and alternatives

- Skill359 is being assessed by fresh reviewers361 and364 through ordinary tasks and nine official source comparisons. No final Skill359 adoption score is assigned in this publication.
''',1)
s=s.replace('[Current published 352 adoption review 353]','[Earlier 352 adoption review 353]')
s=s.replace('## Search and AI discoverability\n','''## Search and AI discoverability

- [Actual complete-app promotion362](https://github.com/susuky/ai-discoverability/tree/main/examples/productive-ui/promotion-362): whole candidate application bodies retain the live route's canonical, social and structured metadata. Complete before/candidate/published HTML, actual HTTP observations and UI native transfers are retained.
''',1)
new['docs/llms.txt']=s
h=old['docs/evidence/index.html']
for a,b in [
('<tr><td>Training Atlas349 · review354</td><td>96/100</td><td>Yes</td><td>Yes</td></tr>','<tr><td>Training Atlas358 · review364</td><td>88/100</td><td>Yes</td><td>No</td></tr>'),
('<tr><td>Kanso344 · review353</td><td>93/100</td><td>Yes</td><td>No</td></tr>','<tr><td>Kanso356 · review361</td><td>89/100</td><td>Yes</td><td>No</td></tr>')]:
 assert a in h,a
 h=h.replace(a,b,1)
start=h.index('<section><h2>The installed Skill, through 352.</h2>')
end=h.index('</section>',start)+len('</section>')
h=h[:start]+'''<section><h2>The installed Skill, through 359.</h2><p>The <a href="../reviews/v08/skill-refinement-359/README.md">complete 60-file package</a> includes precise Apple framework routes, editable portable capture, visible chart labels and ordinary undo/redo continuation. Fresh reviewers 361 and 364 are using this exact package to build and operate ordinary products before comparing nine official alternatives. Their final Skill verdicts are pending.</p><p>The earlier 352 package scored <a href="../reviews/v08/kanso-cold-353/phase2/PHASE2-REPORT-SEALED.md">90/100 in review 353</a> and <a href="../reviews/v08/atlas-cold-354/phase2-skill-adoption-review.md">91/100 in review 354</a>. Both selected it as the main UI Skill and accepted autonomous design engineering; both retained specialists. Their original cases and failures remain unchanged.</p></section>'''+h[end:]
start=h.index('<section><h2>Latest complete work.</h2>')
end=h.index('</section>',start)+len('</section>')
h=h[:start]+'''<section><h2>Latest complete work.</h2><p><a href="../reviews/v08/actual-refinement-368/gallery.html">Atlas 368 actual paired screens</a> show unchanged plan inspection and compact mobile controls at enlarged text. All 215 original records, four attachments and five drafts survive; two new pending plans remain complete after cold offline use and two empty native restores.</p><p><a href="../reviews/v08/actual-refinement-365/BENCHMARK.md">Kanso 365</a> brings the first reading paragraph from y=274 to y=182, keeps full history readable and preserves native undo/redo after reload. Its final 24 notes, 83 versions and 18 attachments include complete original work. <a href="../reviews/v08/release-checks/verified-candidates-370/README.md">Download complete source and native inputs.</a></p><p>The preceding exact sources scored <a href="../reviews/v08/atlas-cold-364/phase1-final.md">Atlas 358: 88/100</a> and <a href="../reviews/v08/kanso-cold-361/phase1-report-sealed.md">Kanso 356: 89/100</a>. Both received daily use Yes and world-class No. Their full observations are retained. The new repairs await their own independent scores.</p><p><a href="../reviews/v08/novice-refinement-351/comparison.html">Silver Room 351 before and after</a> retains 15 orders, four drafts, 104 history entries and 33 original files. <a href="../reviews/v08/cue-shoe-refinement-346/README.md">Cue and Shoe Repair 346</a> are the current live static products.</p></section>'''+h[end:]
new['docs/evidence/index.html']=h
for name,value in new.items():(R/name).write_text(value)
(E/'entry-change-summary.json').write_text(json.dumps({'changed':names,'beforeLines':{n:len(v.splitlines()) for n,v in old.items()},'afterLines':{n:len(v.splitlines()) for n,v in new.items()},'shippingSkill':359,'skillReviewStatus':'in progress','sealedProductReviews':[{'source':358,'review':364,'score':88},{'source':356,'review':361,'score':89}],'googleRankOne':'unmet'},indent=2))
print((E/'entry-change-summary.json').read_text())
