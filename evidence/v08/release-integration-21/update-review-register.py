from pathlib import Path
from datetime import datetime, timezone
import json, re
ROOT=Path('/home/nvidia/ping/productive-ui')
review=ROOT/'docs/reviews/v08/README.md'
rows=[
('Coffee notes refinement 10','93/100','Yes','Yes','ordinary-cold-21/verdict.md'),
('Pottery refinement 5','89/100','Yes','No','ordinary-cold-21/verdict.md'),
('Equipment lending refinement 4','92/100','Yes','Yes','ordinary-cold-21/verdict.md'),
('Homepage / Stillwork 21','82/100','No','No','ordinary-cold-21/verdict.md'),
('Training Atlas 21','78, original; corrected input probe','Original No affected','Original No','daily-cold-21/review.md'),
('Kanso 20 isolated','86/100','Yes, notes and occasional boards','No','daily-cold-21/review.md'),
('Squoosh 13','100/100','Yes','Yes','mature-photo-cold-20/first-verdict.md'),
('Architecture diagram refinement 4','100/100','Yes','Yes','mature-photo-cold-20/first-verdict.md'),
('Photography refinement 1','100/100','Yes','Yes','mature-photo-cold-20/first-verdict.md')]
table='| Product and version operated | Score | Adoption | World-class in the operated task |\n|---|---:|---|---|\n'
table+='\n'.join('| ['+name+']('+url+') | '+score+' | '+adoption+' | '+world+' |' for name,score,adoption,world,url in rows)
section="""## Latest frozen observations: ordinary and daily 21; mature/photo 20

"""+table+"""

The ordinary reviewer froze its verdict at 2026-12-05T12:14:32Z before reading source or earlier scores. All four products retained its authored long content through offline writing, actual downloads and imports in empty browser contexts. Remaining findings concerned compact long-name reading, note and detail discovery, clipped month controls, roster numbering, duplicate workspace navigation and enlarged workspace overflow. Its 149 screenshots and original criterion ledger remain attached to the operated versions.

The daily reviewer froze at 2026-12-05T12:26:25.522684Z. Its subsequent [event-by-event input-probe correction](daily-cold-21-followup/probe-correction.md) retracts the settings-to-weight data-loss attribution: the dialog was still open and the weight field received no input events. A real click/key sequence after the visible dialog closed saved 52.5 × 12 and retained it after a fresh form login. The original 78 and No judgments remain affected historical observations. Kanso's actual canvas displacement and short-screen tool crowding remain documented findings.

[Pottery refinement 6](../../studies/plain-brief-pottery/refinement-6/README.md) and [HOME22](release-checks/home-22/README.md) have separate source snapshots and matched operated evidence. The [Figma and portable design-system study](../../studies/figma-handoff/README.md) adds a real bound component, typed variables, an independent Style Dictionary consumer and exact retained records. Implementations receive no replacement reviewer score.

Every earlier first delivery, original score, failed probe and correction remains below. Each judgment belongs to its own version and declared task.

"""
s=review.read_text()
assert 'Latest frozen observations: ordinary, daily and mature/photo 20' in s
s=s.replace('## Latest frozen observations: ordinary, daily and mature/photo 20','## Historical frozen observations: ordinary, daily and mature/photo 20',1)
review.write_text(s.replace('# v0.8 review and iteration record\n','# v0.8 review and iteration record\n\n'+section,1))
evidence=ROOT/'docs/evidence/index.html'
s=evidence.read_text()
start=s.index('<section><h2>See what independent reviewers said.</h2>')
end=s.index('<section>',start+10)
body='<section><h2>See what independent reviewers said.</h2><p>Fresh reviewers enter their own work before reading source or prior scores. These are frozen observations from ordinary and daily review 21, alongside mature/photo review 20. Each score belongs to the version actually operated.</p><table><thead><tr><th>Tested product</th><th>Score</th><th>Adoption</th><th>World-class in the operated task</th></tr></thead><tbody>'
for name,score,adoption,world,url in rows:
    body+='<tr><td><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+url+'">'+name+'</a></td><td>'+score+'</td><td>'+adoption+'</td><td>'+world+'</td></tr>'
body+='</tbody></table><p>The ordinary reviewer retained all authored long content through offline work and actual fresh imports. Its remaining deductions concerned navigation, long-name reading and workspace layout. Squoosh, the native editable diagram and photography retain their separate 100/100 review observations.</p>'
body+='<p>The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/daily-cold-21-followup/probe-correction.md">Atlas event-by-event correction</a> retracts the settings-to-weight data-loss attribution: the initial weight field received no input while its settings dialog remained open. Real click/key entry after the dialog closes preserves 52.5 × 12 through saving and a fresh form login. The original score and judgments remain historical with that correction attached.</p>'
body+='<p>The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/mature-photo-cold-20/phase2-skill-replacement.md">package assessment 20</a> chooses Productive UI for five of the nine specialist workflows and names four remaining exchanges in its operated snapshot. The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md">complete review register</a> retains every first delivery, historical judgment, failed probe and correction.</p></section>'
evidence.write_text(s[:start]+body+s[end:])
record={'updatedAt':datetime.now(timezone.utc).isoformat(),'ordinaryReview':'ordinary-cold-21','dailyReview':'daily-cold-21','atlasCorrection':'daily-cold-21-followup/probe-correction.md','historicalReviewsRetained':True,'implementerAssignedReplacementScores':False}
(ROOT/'evidence/v08/release-integration-21/review-register-update.json').write_text(json.dumps(record,indent=2)+'\n')
print('REVIEW21_REGISTER_UPDATED',json.dumps(record))
