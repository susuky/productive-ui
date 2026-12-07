from pathlib import Path
from datetime import datetime, timezone
import json, difflib, re
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-154'
E=R/'evidence/v08/release-checks/integration-154'
B='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'
changes=[]
def change(rel, after):
    p=R/rel;before=p.read_text()
    assert before!=after,rel
    for stage,value in [('discoverability-before',before),('discoverability-after',after)]:
        out=E/stage/rel;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(value)
    p.write_text(after);changes.append((rel,before,after))
p=R/'docs/evidence/index.html';s=p.read_text()
old='<section><h2>Compare actual product changes.</h2>'
a=s.index(old);b=s.index('</section>',a)+len('</section>')
new='<section><h2>Compare current product changes.</h2><p>The <a href="../cases/">six-product viewer</a> contains455 matched pairs. Atlas139 and Kanso140 are deployed in the actual applications. Every older pair retains its original source stage; the newest Kanso views operate both actual builds with the same complete native workspace.</p><ul><li><a href="../cases/?case=atlas&amp;mode=after">Training Atlas139</a> — compact workout recording and complete native offline backup. <a href="'+B+'release-checks/integration-142/README.md">Actual source, build and deployment</a>.</li><li><a href="../cases/?case=kanso&amp;mode=after">Kanso140</a> — long-title navigation, short-screen writing and offline descendant navigation. <a href="'+B+'release-checks/integration-143/README.md">Matched actual builds and complete native replay</a>.</li><li><a href="../work/">Stillwork48, bookshop11 and MANRI14</a> — full-height writing, bounded cover art, readable enlarged actions and footer labels. <a href="'+B+'release-checks/integration-144/README.md">Current sources and tested portable package</a>.</li></ul><p>Measurements retain their recorded fixture, viewport and source. The independent judgments below operate separately authored workloads.</p></section>'
s=s[:a]+new+s[b:]
marker='<section><h2>See what independent reviewers said.</h2>'
assert marker in s
rows=[
('atlas-cold-149/phase1-sealed-report.md','Training Atlas139','8.08/10','Yes','No'),
('kanso-cold-150/phase1-report.md','Kanso140','86/100','Yes','No'),
('ordinary-cold-136/report.phase1.md','Stillwork47','95/100','Yes','No'),
('ordinary-cold-136/report.phase1.md','Bookshop10','93/100','Yes','No'),
('ordinary-cold-136/report.phase1.md','MANRI13','99.5/100','Yes','Yes')]
table=''.join('<tr><th scope="row"><a href="'+B+href+'">'+name+'</a></th><td>'+score+'</td><td>'+daily+'</td><td>'+world+'</td></tr>' for href,name,score,daily,world in rows)
latest='<section id="current-reviews"><h2>Read the latest sealed judgments.</h2><p>Reviewers enter without earlier task context, fix their own rubric before navigation, create complete original work and seal their UI judgment before reading the Skill or competitors. Each score below belongs to that exact input and rubric.</p><div aria-label="Latest sealed product review results" class="ref-table-scroll" role="region" tabindex="0"><table><thead><tr><th>Operated input</th><th>Original score</th><th>Daily adoption</th><th>World-class</th></tr></thead><tbody>'+table+'</tbody></table></div><p>Atlas149 retains33 complete records and two images through native and cold-offline transfer; its remaining deductions concern selection, long-note placement, enlarged controls and an immediate-save draft-tail loss. Kanso150 retains18 full notes,23 native versions and two images through both complete transfers; its remaining deductions concern long-name navigation, fixed-header height, scheduling placement and enlarged search density.</p><p>Ordinary136 records the preceding47/10/13 inputs. Current48/11/14 address those four findings and are undergoing a separate fresh review. The latest <a href="'+B+'atlas-cold-115/phase2.md">package review115</a> answers No / Yes / Conditional for removing all nine specialists, autonomous operational-web evolution and novice world-class output. <a href="'+B+'README.md">Complete chronological record</a>.</p></section>'
s=s.replace(marker,latest+'<section><h2>Earlier operated revisions.</h2>',1)
# Attach exact current primary reports to the existing CollectionPage identity.
soup=BeautifulSoup(s,'html.parser')
ld=soup.find('script',type='application/ld+json')
schema=json.loads(ld.string)
schema['citation']=[B+href for href in dict.fromkeys(row[0] for row in rows)]+[B+'atlas-cold-115/phase2.md']
old_ld=str(ld.string);s=s.replace(old_ld,json.dumps(schema,ensure_ascii=False,separators=(',',':')),1)
change('docs/evidence/index.html',s)
llm=R/'docs/llms.txt';s=llm.read_text()
current="""## Current sealed evidence

- [Training Atlas139, independent149](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-149/phase1-sealed-report.md):8.08/10, daily adoption Yes, world-class No. Own33-record/two-image workload, full native/cold-offline results and original immediate-save and layout findings.
- [Kanso140, independent150](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-150/phase1-report.md):86/100, daily adoption Yes, world-class No. Own18-note/23-version/two-image workload, exact native transfers, offline first navigation and original responsive-hierarchy findings.
- [Ordinary136](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-136/report.phase1.md):95/93/99.5 for Stillwork47/bookshop10/MANRI13. Full original rubrics, workflow and content comparisons.
- [Current ordinary product integration144](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-144/README.md):Stillwork48/bookshop11/MANRI14 address the preceding findings; actual sources, matched changes and a complete portable bookshop opened offline.
- [Current package judgment115](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-115/phase2.md):No / Yes / Conditional for universal specialist replacement, autonomous operational-web evolution and novice world-class output; original experiment and scope retained.
- [Curated subject material workflow152](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-evolution-152/README.md):Optional Hallmark metadata, current Commons attribution, actual local acquisition, full provenance retention and inspected desktop/phone crops.

"""
assert '## Current sealed evidence' not in s
change('docs/llms.txt',s.replace('## Evidence\n',current+'## Evidence\n',1))
p=R/'docs/cases/products/kanso/v08/iteration-140/README.md';s=p.read_text()
out=re.sub(r'Independent150 is operating[^.]*\.', 'Independent150 has sealed its separate own-workload judgment below.',s)
if out!=s:change('docs/cases/products/kanso/v08/iteration-140/README.md',out)
p=R/'docs/reviews/v08/skill-evolution-152/README.md';s=p.read_text()
s+='\nThe first local crop inspection found the image element\'s original HTML height overruling the intended aspect ratio. The final proof sets responsive height explicitly to auto: desktop1044.8125×696.53125 and phone350×437.5. The phone source link shares the existing heading row. [Original frames and measurements](../../../../evidence/v08/skill-evolution-152/crop-first-pass/) and the [observed correction](../../../../evidence/v08/skill-evolution-152/crop-finding.json) remain available. The root reviewer directly viewed both final crops.\n'
change(str(p.relative_to(R)),s)
(D/'discoverability-current.patch').write_text(''.join(''.join(difflib.unified_diff(a.splitlines(True),b.splitlines(True),fromfile='a/'+p,tofile='b/'+p)) for p,a,b in changes))
(E/'discoverability-current.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':[p for p,a,b in changes],'currentEvidencePresentInInitialHTML':True,'priorReviewTablesRetained':True,'rankObservationChanged':False},ensure_ascii=False,indent=2)+'\n')
print('CURRENT_EVIDENCE154_UPDATED',len(changes),flush=True)
