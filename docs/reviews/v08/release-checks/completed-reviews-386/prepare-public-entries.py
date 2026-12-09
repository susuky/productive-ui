from pathlib import Path
from datetime import datetime,timezone
import json,re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/completed-reviews-386'
E=R/'evidence/v08/release-checks/completed-reviews-386'
payload=json.loads((D/'proposed-entries.json').read_text())
payload.pop('notes',None)
(D/'proposed-entries.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')
updates=payload['markdown']
# Installation376 is an earlier-source observation; the new release gets its own receipt.
updates['README.md']=re.sub(r'^The install branch contains.*$', 'The install branch contains the shipping Skill and its license. Working examples, original reviews and [release verification](docs/reviews/v08/release-checks/completed-reviews-386/README.md) live here.',updates['README.md'],flags=re.M)
updates['README.zh-TW.md']=re.sub(r'^安裝分支包含.*$', '安裝分支包含正式 Skill 與授權；實際作品、原始審查與[發布驗證](docs/reviews/v08/release-checks/completed-reviews-386/README.md)保存在此 repo。',updates['README.zh-TW.md'],flags=re.M)
html=(R/'docs/evidence/index.html').read_text()
def section(text,heading):
    marker='<h2>'+heading+'</h2>'
    at=text.index(marker)
    start=text.rfind('<section',0,at)
    end=text.index('</section>',at)+len('</section>')
    return text[start:end]
original_reviews=section(html,'Published product reviews.')
latest='''<section id="latest-product-reviews"><h2>Latest independent product reviews.</h2><p>Each reviewer sealed their own criteria and first impressions before reading source or earlier judgments, then operated the complete original workspace. Scores retain the original scale and exact reviewed source.</p><div class="table-wrap"><table><thead><tr><th>Exact reviewed source</th><th>Score</th><th>Daily adoption</th><th>World-class</th></tr></thead><tbody><tr><td><a href="../reviews/v08/atlas-cold-381/FINAL-REVIEW.md">Atlas 369 · review 381</a></td><td>8.19/10</td><td>Yes</td><td>No</td></tr><tr><td><a href="../reviews/v08/kanso-cold-382/score-sealed.md">Kanso 379 · review 382</a></td><td>93/100</td><td>Verified Chromium 159</td><td>No</td></tr><tr><td><a href="../reviews/v08/film-cold-375/REPORT.md">Silver Room 351 · review 375</a></td><td>86/100</td><td>Not as the sole studio system</td><td>No</td></tr></tbody></table></div><p>Later implementations retain their own complete work and await their exact-source judgments. <a href="../reviews/v08/release-checks/completed-reviews-386/README.md">Latest delivery and replay material</a> · <a href="../reviews/v08/README.md">Complete historical register</a>.</p></section>'''
html=html.replace(original_reviews,latest+'<details><summary>Earlier product reviews and original judgments</summary>'+original_reviews.replace('Published product reviews.','Earlier published product reviews.',1)+'</details>',1)
old_skill=section(html,'The installed Skill, through 359.')
new_skill=old_skill.replace('The installed Skill, through 359.','The current Skill.',1)
new_skill=new_skill.replace('<p>The <a href="../reviews/v08/skill-refinement-359/README.md">complete 60-file package</a> has two sealed independent adoption reviews. Each reviewer built and operated a complete ordinary product before reading nine official alternatives.</p>','''<p>The <a href="../reviews/v08/top-layer-measurement-390/REVIEWER-START.md">current complete 60-file package</a> combines a <a href="../reviews/v08/skill-refinement-374/BUILD-REPORT.md">shorter design workflow with actual product refinement</a> and <a href="../reviews/v08/top-layer-measurement-390/README.md">repaired native dialog and popover measurements</a>. The unchanged Cue fixture and twelve regression cases pass in a real browser, with the original false positives retained.</p><p>The table records the earlier <a href="../reviews/v08/skill-refinement-359/README.md">Skill 359</a>. Those reviewers built and operated complete ordinary products before comparing nine official alternatives. The current package's new adoption judgment is recorded separately.</p>''')
assert new_skill!=old_skill
html=html.replace(old_skill,new_skill,1)
old_work=section(html,'Latest complete work.')
new_work='''<section><h2>Latest complete work.</h2><p><a href="../reviews/v08/actual-refinement-379/BENCHMARK.md">Kanso 379</a> reduces the 320px toolbar from 99px to 53px and expands its 200% history reading viewport from 63px to 262px. Long-note replacement, Undo/Redo, full offline work and two empty restores preserve all original material; the final workspace contains 28 notes, 109 versions and 22 attachments.</p><p><a href="../reviews/v08/film-refinement-383/REPORT.md">Silver Room 383</a> corrects scan-only processing, records reversals and completes customer delivery in the work order. Full cold and two-recipient work ends with 22 orders, 147 history entries, seven drafts and 42 original files.</p><p><a href="../reviews/v08/skill-cold-380/REVIEWER-START.md">Cue 380</a> supplies the complete frozen theatre workspace, original and final native data, actual operations and a neutral independent-review entry. Its original six shows and pending drafts remain in the complete seven-show result.</p><p><a href="../reviews/v08/atlas-cold-381/FINAL-REVIEW.md">Training Atlas 369's independent review</a> retains complete daily work, the original 8.19/10 judgment and specific interaction, enlargement and language findings.</p></section>'''
html=html.replace(old_work,new_work+'<details><summary>Earlier complete-work update</summary>'+old_work.replace('Latest complete work.','Earlier complete work.',1)+'</details>',1)
start=html.index('<section><h2>Give it an ordinary request.</h2>')
end=html.index('<section><h2>Follow a real design handoff.</h2>',start)
historical=html[start:end].replace('Three fresh agents use the current shipping skill','Three fresh agents used the package supplied for these studies',1)
html=html[:start]+'<details><summary>Historical studies, exact versions and original outcomes</summary>'+historical+'</details>'+html[end:]
match=re.search(r'<script type="application/ld\+json">(.*?)</script>',html,re.S)
entity=json.loads(match.group(1))
for path in ['atlas-cold-381/FINAL-REVIEW.md','kanso-cold-382/score-sealed.md','film-cold-375/REPORT.md','skill-refinement-374/BUILD-REPORT.md','top-layer-measurement-390/README.md']:
    url='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+path
    if url not in entity['citation']: entity['citation'].append(url)
html=html[:match.start(1)]+json.dumps(entity,ensure_ascii=False,separators=(',',':'))+html[match.end(1):]
updates['docs/evidence/index.html']=html
register=(R/'docs/reviews/v08/README.md').read_text()
assert register.startswith('# v0.8 review and iteration record\n')
register_body=register.split('\n',1)[1]
register_body=register_body.replace('## Current sealed observations 286–291 and integrated284','## Earlier sealed observations 286–291 and integrated284',1)
prefix="""# v0.8 review and iteration record

## Latest completed delivery — 386

The [delivery index](release-checks/completed-reviews-386/README.md) connects the complete current materials, original failures and source-specific judgments. The current 60-file [Skill 390](top-layer-measurement-390/REVIEWER-START.md) includes [workflow 374](skill-refinement-374/BUILD-REPORT.md) and [13 passing native top-layer measurement checks](top-layer-measurement-390/README.md).

| Exact reviewed product | Independent score | Adoption and world-class judgment |
| --- | ---: | --- |
| [Atlas 369 / review 381](atlas-cold-381/FINAL-REVIEW.md) | 8.19/10 | Daily Yes; world-class No |
| [Kanso 379 / review 382](kanso-cold-382/score-sealed.md) | 93/100 | Daily Yes in verified Chromium 159; world-class No |
| [Silver Room 351 / review 375](film-cold-375/REPORT.md) | 86/100 | Not adopted as the sole studio system; world-class No |

Completed subsequent implementations: [Kanso 379](actual-refinement-379/README.md), [Silver Room 383](film-refinement-383/REPORT.md) and [Cue 380](skill-cold-380/REVIEWER-START.md). Their exact-source independent reviews are added when sealed; implementation results do not alter the table's original judgments.

[Skill 359 adoption reviews 361/364](release-checks/completed-reviews-378/README.md) remain 88/100 and 86/100, with main-Skill adoption Yes, sole-Skill adoption No and novice world-class No. [Disk recovery 387](release-checks/disk-recovery-387/README.md) records 89.372GiB reclaimed and root filesystem usage reduced from82% to76%.

## Historical register

The entries below describe their named historical source and release, including the state that was current at that time. Every original score and failure remains linked.
"""
updates['docs/reviews/v08/README.md']=prefix+register_body
changes=[]
for rel,after in updates.items():
    target=R/rel
    before=target.read_text()
    saved=E/'source-before'/rel
    assert not saved.exists(),str(saved)
    saved.parent.mkdir(parents=True,exist_ok=True)
    saved.write_text(before)
    target.write_text(after)
    changes.append({'path':rel,'beforeBytes':len(before.encode()),'afterBytes':len(after.encode())})
# Make the already retained original phone views directly readable in the benchmark.
bench=R/'docs/reviews/v08/actual-refinement-379/BENCHMARK.md'
b=bench.read_text()
assert '## Original paired phone views' not in b
bench.write_text(b+"""
## Original paired phone views

Both views use the complete original workspace at 320px, before new work was added. The candidate capture records the toolbar layout repair; the final input-handler repair and complete data journey are recorded separately above.

| Before | After layout repair |
| --- | --- |
| ![Original 320px editor toolbar](../../../../evidence/v08/actual-refinement-379/browser/009-before-320-collapsed.png) | ![Revised 320px editor toolbar](../../../../evidence/v08/actual-refinement-379/browser/015-after-v2-320-toolbar.png) |
""")
(E/'entry-preparation.json').write_text(json.dumps({'observedAt':datetime.now(timezone.utc).isoformat(),'sourceBeforeRelease':'eb0737f76f2def1b7880f9d3f2451b70f14d3856','changes':changes,'historicalReviewFilesEdited':False,'newIndependentScoresAssigned':False},indent=2)+'\n')
print(json.dumps({'updated':changes,'benchmarkPairedViews':True},indent=2))
