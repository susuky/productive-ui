from pathlib import Path
from datetime import datetime, timezone
from bs4 import BeautifulSoup
import json,shutil,re
repo=Path('/home/nvidia/ping/productive-ui');raw=repo/'evidence/v08/release-integration-24'
snapshot=raw/'register-before';snapshot.mkdir(exist_ok=True)
targets=['docs/reviews/v08/README.md','docs/evidence/index.html','docs/cases/product-data.js','docs/cases/index.html','docs/studies/plain-brief-native/index.html','README.md','README.zh-TW.md','scripts/render-case-index.mjs']
for rel in targets:
 p=snapshot/rel;assert not p.exists(),p
 p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(repo/rel,p)
rows=[
('Coffee notes refinement 13',94,'Yes','Yes','ordinary-cold-24/phase1-review.md'),
('Pottery refinement 8',79,'Conditional: short notes','No','ordinary-cold-24/phase1-review.md'),
('Equipment lending refinement 7',74,'No for the main ledger','No','ordinary-cold-24/phase1-review.md'),
('Homepage / Stillwork 25',85,'Yes for local documents and portable demo work','No','ordinary-cold-24/phase1-review.md'),
('Training Atlas 23',92,'Yes','No','daily-cold-23/report.md'),
('Kanso 22',91,'Yes','No','daily-cold-23/report.md'),
('Afterlight initial native app',87,'Yes for personal use','No','native-cold-21/phase1-product-verdict.md'),
('Squoosh 13',100,'Yes','Yes','mature-photo-cold-20/first-verdict.md'),
('Architecture diagram refinement 4',100,'Yes','Yes','mature-photo-cold-20/first-verdict.md'),
('Photography refinement 1',100,'Yes','Yes','mature-photo-cold-20/first-verdict.md')]
latest='## Latest frozen observations: ordinary 24; daily 23; native 21; mature/photo 20\n\n| Product and version operated | Score | Adoption | World-class in the operated task |\n|---|---:|---|---|\n'
for name,score,adopt,world,path in rows:latest+=f'| [{name}]({path}) | {score}/100 | {adopt} | {world} |\n'
latest+="""
The ordinary reviewer sealed its result at 2026-12-05T16:43:55.071Z using its own rubric and original content. Coffee met its declared world-class rule. Pottery's 419-character note occupied a 1,210.25 px row at 1024 px. Equipment blocked an old loan's note edit after a partial return and a new loan. Stillwork retained the complete workspace, including unsaved writing, through actual downloads and fresh imports; its composition and narrow enlarged range control received deductions. The review preserves 204 screenshots, 18 actual downloads, failed probes and its exposure disclosure.

Daily review 23 independently adopted Atlas 23 and Kanso 22 at 92 and 91. Its original inputs, native downloads, offline work and canvas operations remain attached to those builds. [Atlas 24 and Kanso 23](daily-cold-23-followup/handoff.md) now run from merged production sources. Atlas keeps Add set available, reduces the long-title card and shows the last actual recovery reading with its date. Kanso bounds its long title while retaining complete native reading and editing, preserves whole-document selection and makes recent writing easier to resume. A fresh reviewer is operating the exact deployed builds with its own input.

[Home 26](release-checks/home-26/README.md) adds an ink selection and warm reading surface, a direct existing workspace entry and a complete native range control. At 320 px with individually doubled text the range label fits and controls recover 51 px vertically. Ten viewport/text cases and the 21 existing demo checks pass; complete workspace and actual CSV contents are retained. [Equipment 8](gear-8-followup/README.md) repairs the old-loan note edit while preserving completed returns and the new loan. These separate implementations receive no replacement reviewer score.

The [native first-use review](native-cold-21/phase1-product-verdict.md) gives the original Afterlight app 87/100 and adopts it for personal use. It preserves every original run, including normal, AX5 and bounded-offline evidence. Its independent [package assessment](native-cold-21/phase2-adoption-verdict.md) chooses Productive UI as the default and would remove three of the nine named skills for its workflow, while retaining six specialist workflows. The actual read-only Figma handoff, two token-consumer replays and three catalogue queries are linked there. Earlier assessments retain their own scope and judgments.

Every earlier delivery, score, failed probe and correction remains below.

"""
p=repo/targets[0];text=p.read_text();old='## Latest frozen observations: ordinary 23; daily 22; mature/photo 20';assert text.count(old)==1
p.write_text(text.replace(old,latest+old.replace('Latest','Historical'),1))
p=repo/'docs/evidence/index.html';soup=BeautifulSoup(p.read_text(),'html.parser')
section=lambda title:next(s for s in soup.select('main section') if s.h2 and s.h2.get_text()==title)
sec=section('See what independent reviewers said.');table=sec.select_one('tbody');table.clear()
for name,score,adopt,world,path in rows:
 tr=soup.new_tag('tr');td=soup.new_tag('td');a=soup.new_tag('a',href='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+path);a.string=name;td.append(a);tr.append(td)
 for value in [f'{score}/100',adopt,world]:
  td=soup.new_tag('td');td.string=value;tr.append(td)
 table.append(tr)
ps=sec.find_all('p',recursive=False);assert len(ps)==4
copy=[
'Fresh reviewers operate their own work before reading product source or prior scores. These observations come from ordinary review 24, daily review 23, native review 21 and mature/photo review 20. Each score belongs to the exact version and declared task.',
'Coffee met the ordinary reviewer’s world-class rule. A long pottery note produced a 1,210 px row; an equipment note edit was blocked after a partial return and reloan. Stillwork preserved complete workspace transfers and unsaved writing, with deductions for composition and the narrow enlarged range control. Original inputs, 204 screenshots, 18 actual downloads and all corrections remain public.',
'Atlas 24 and Kanso 23 are deployed and undergoing a fresh review. Atlas keeps sequential set entry available, bounds long titles and dates the latest actual recovery reading. Kanso preserves complete title reading, whole-document selection and direct writing return. Home 26 improves the working composition and recovers 51 px around the enlarged range control; equipment 8 repairs the historical-note edit.']
for tag,t in zip(ps,copy):tag.clear();tag.string=t
ps[3].clear();ps[3].append(BeautifulSoup('Read the <a href="../reviews/v08/daily-cold-23-followup/handoff.md">matched daily-product comparisons</a>, <a href="../reviews/v08/release-checks/home-26/README.md">Home 26 operations</a> and <a href="../reviews/v08/gear-8-followup/README.md">equipment repair</a>. The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/native-cold-21/phase2-adoption-verdict.md">native reviewer’s package assessment</a> chooses Productive UI as its default and replaces three of nine named skills in its workflow. The <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md">complete review register</a> retains every original verdict.','html.parser'))
tag=section('Compare actual product changes.').find('p',recursive=False);tag.clear();tag.append(BeautifulSoup('The <a href="../cases/">six-product case viewer</a> pairs matching screenshots with product decisions and replay records. Training Atlas 24 and Kanso 23 are deployed with <a href="../reviews/v08/daily-cold-23-followup/handoff.md">matched captures, complete original content and actual native readback</a>. Earlier iterations remain available.','html.parser'))
for tag in section('Follow a real design handoff.').find_all('p',recursive=False):
 if 'native iPhone study' in tag.get_text():
  tag.clear();tag.append(BeautifulSoup('The <a href="../studies/plain-brief-native/">native iPhone study</a> includes the app, Xcode project, original runs and independent normal, AX5 and bounded-offline operations. Its <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/native-cold-21/phase1-product-verdict.md">fresh reviewer</a> scored the unchanged initial delivery 87/100 and adopted it for personal use.','html.parser'))
p.write_text(str(soup).replace('Seventeen public routes were checked','Eighteen public routes were checked'))
p=repo/'docs/studies/plain-brief-native/index.html';text=p.read_text();old='The delivery keeps every original run, including failed probes and accessibility findings. The independent reviewer is assessing the frozen app with a new input and its own rubric.';assert old in text
text=text.replace(old,'The delivery keeps every original run, including failed probes and accessibility findings. An independent reviewer operated this frozen app with new multilingual content, normal and AX5 text and an actual bounded-offline journey. Its <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/native-cold-21/phase1-product-verdict.md">sealed verdict is 87/100</a>: adopted for personal use, with remaining first-use, metadata and editing costs. Its <a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/native-cold-21/phase2-adoption-verdict.md">separate skill assessment</a> records the actual handoff and competitor-workflow probes.',1);p.write_text(text)
print('REGISTER24_TEXT_UPDATED',len(rows))
