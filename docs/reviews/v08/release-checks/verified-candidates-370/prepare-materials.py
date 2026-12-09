"""Publish complete material entry points and package the sealed Atlas review."""
from pathlib import Path
import json,shutil,tarfile
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/verified-candidates-370'
E=R/'evidence/v08/release-checks/verified-candidates-370'
A=R/'.artifacts/release-checks/verified-candidates-370'
release='https://github.com/susuky/productive-ui/releases/download/verified-candidates-370/'
def keep(info):
 parts=Path(info.name).parts
 if any(x in {'node_modules','vite-cache','__pycache__','.git','atlas-media'} for x in parts):return None
 if any('phase2' in x for x in parts):return None
 if info.name.endswith('-private.log') or 'access-private' in info.name:return None
 return info
review_archive=A/'atlas364-phase1-complete-replay.tar.gz'
assert not review_archive.exists()
with tarfile.open(review_archive,'w:gz',dereference=False) as tf:
 tf.add(R/'.artifacts/actual-refinement-358/after',arcname='atlas364-review/candidate',filter=keep)
 tf.add(R/'.artifacts/atlas-cold-364/product/review-tools',arcname='atlas364-review/operated-review-tools',filter=keep)
 tf.add(R/'.artifacts/atlas-cold-364/new-work',arcname='atlas364-review/new-work',filter=keep)
 for name in ['criteria-sealed.json','first-impression-blank.md','first-impression-complete.md','phase1-final.md','phase1-score.json','phase1-seal.json']:
  tf.add(R/'docs/reviews/v08/atlas-cold-364'/name,arcname='atlas364-review/docs/'+name)
 evidence=R/'evidence/v08/atlas-cold-364'
 for p in sorted(evidence.rglob('*')):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(evidence)
  if p.name=='actions.jsonl' or any('phase2' in x for x in rel.parts) or 'private' in rel.parts or 'access-private' in p.name:continue
  tf.add(p,arcname='atlas364-review/evidence/'+rel.as_posix(),recursive=False,filter=keep)
print('ATLAS_PHASE1_ARCHIVE',review_archive.stat().st_size,flush=True)
p=R/'docs/reviews/v08/actual-refinement-358/README.md'
saved=E/'source-before/docs/reviews/v08/actual-refinement-358/README.md'
saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,saved)
s=p.read_text()
s=s.replace('../../../../.artifacts/actual-refinement-358/after/REVIEWER-START.md','REVIEWER-START.md')
for filename in ['atlas-refinement-358-after.tar.gz','atlas-refinement-358-before.tar.gz','atlas-refinement-358-route-a.tar.gz']:
 s=s.replace('../../../../.artifacts/actual-refinement-358/'+filename,release+filename)
dest=R/'evidence/v08/actual-refinement-358/public-native-inputs';dest.mkdir(exist_ok=True)
for filename in ['final-workspace.atlas','atlas-complete.atlas']:
 shutil.copy2(R/'.artifacts/actual-refinement-358/after/inputs'/filename,dest/filename)
 s=s.replace('../../../../.artifacts/actual-refinement-358/after/inputs/'+filename,'../../../../evidence/v08/actual-refinement-358/public-native-inputs/'+filename)
p.write_text(s)
shutil.copy2(R/'.artifacts/actual-refinement-358/after/REVIEWER-START.md',R/'docs/reviews/v08/actual-refinement-358/REVIEWER-START.md')
s359=R/'docs/reviews/v08/skill-refinement-359'
shutil.copy2(R/'.artifacts/skill-refinement-359/original-full-day-with-pending.json',s359/'original-full-day-with-pending.json')
for filename in ['README.md','reviewer-entry.md']:
 p=s359/filename;saved=E/'source-before/docs/reviews/v08/skill-refinement-359'/filename;saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,saved)
 s=p.read_text().replace('../../../../.artifacts/skill-refinement-359/original-full-day-with-pending.json','original-full-day-with-pending.json')
 s=s.replace('../../../../.artifacts/skill-refinement-359/soundings-359.tar.gz',release+'soundings-359.tar.gz')
 for folder in ['soundings-after/','soundings-route-b/','soundings-before/']:
  s=s.replace('../../../../.artifacts/skill-refinement-359/'+folder,'PUBLIC-MATERIALS.md')
 p.write_text(s)
asset_specs=[
 ('Training Atlas358 · completed candidate','.artifacts/actual-refinement-358/atlas-refinement-358-after.tar.gz'),
 ('Training Atlas358 · complete before','.artifacts/actual-refinement-358/atlas-refinement-358-before.tar.gz'),
 ('Training Atlas358 · alternate composition','.artifacts/actual-refinement-358/atlas-refinement-358-route-a.tar.gz'),
 ('Training Atlas358 · complete evidence','.artifacts/actual-refinement-358/atlas-refinement-358-evidence.tar.gz'),
 ('Training Atlas368 · completed candidate','.artifacts/actual-refinement-368/atlas-refinement-368-after.tar.gz'),
 ('Training Atlas368 · complete before','.artifacts/actual-refinement-368/atlas-refinement-368-before.tar.gz'),
 ('Training Atlas368 · complete evidence','.artifacts/actual-refinement-368/atlas-refinement-368-evidence.tar.gz'),
 ('Kanso365 · before, both compositions, complete work and evidence','.artifacts/actual-refinement-365/kanso365-portable-review.tar.gz'),
 ('Skill359 Soundings · both compositions, original source and complete input','.artifacts/skill-refinement-359/soundings-359.tar.gz'),
 ('Kanso review361 · sealed complete Phase1 replay','.artifacts/kanso-cold-361/phase1-complete-replay.tar.gz'),
 ('Atlas review364 · sealed complete Phase1 replay',str(review_archive.relative_to(R)))]
assets=[]
for label,rel in asset_specs:
 p=R/rel;assert p.is_file(),p
 assets.append({'label':label,'path':rel,'name':p.name,'bytes':p.stat().st_size,'url':release+p.name})
(E/'release-assets.json').write_text(json.dumps(assets,ensure_ascii=False,indent=2))
for directory,title,match in [
 ('actual-refinement-358','Training Atlas358','atlas-refinement-358-'),
 ('actual-refinement-368','Training Atlas368','atlas-refinement-368-'),
 ('actual-refinement-365','Kanso365','kanso365-'),
 ('skill-refinement-359','Skill359 Soundings','soundings-359'),
 ('kanso-cold-361','Kanso356 · independent review361','phase1-complete-replay'),
 ('atlas-cold-364','Atlas358 · independent review364','atlas364-')]:
 lines=['# '+title+' · complete public material','','The full archives retain the original source, complete native input/output and actual replay material.','']
 for item in assets:
  if item['name'].startswith(match):lines.append('- ['+item['label']+']('+item['url']+') — '+str(item['bytes'])+' bytes.')
 if directory.startswith('actual-refinement-3') and 'atlas' in match:
  lines+=['','The unchanged 2,658-file exercise media collection is supplied by the [shared static-media release](https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz). Follow PORTABLE.md in the candidate for extraction and launch.']
 if directory=='skill-refinement-359':
  lines+=['','The archive contains all three complete Soundings source directories and the original full field log. [Complete original input](original-full-day-with-pending.json) is also available directly.']
 if directory=='atlas-cold-364':
  lines+=['','Extract atlas364-review. Start candidate/ using its neutral REVIEWER-START.md. The original supplied workspace is candidate/inputs/final-workspace.atlas; the complete reviewer output is evidence/downloads/phase1-final-workspace.atlas. The original sealed rubric, first impressions and score are in docs/. Original actions use evidence/phase1-actions.jsonl.']
 (R/'docs/reviews/v08'/directory/'PUBLIC-MATERIALS.md').write_text('\n'.join(lines)+'\n')
rows='\n'.join('| ['+x['label']+']('+x['url']+') | '+str(x['bytes'])+' |' for x in assets)
(D/'README.md').write_text('''# Complete candidates and source-bound reviews · 370

This publication ships the complete 60-file Skill359, Atlas358/368, Kanso365 and the original sealed product reviews. The two fresh Skill359 assessments are in progress.

| Exact source | Independent review | Original score |
| --- | --- | ---: |
| Atlas358 | [364](../../atlas-cold-364/phase1-final.md) | 88/100 |
| Kanso356 | [361](../../kanso-cold-361/phase1-report-sealed.md) | 89/100 |

Both product reviews adopt daily use and judge world-class No. The completed later repairs retain every original failure and do not assign a replacement self-score.

Atlas368 preserves 215 original records, four attachments and five drafts, and adds two complete pending plans through actual offline work and two empty native transfers. Kanso365 preserves original22/69/16 and the entire unfinished draft, and delivers24 notes/83 versions/18 attachments after complete offline use and native transfers.

## Complete downloadable material

| Material | Bytes |
| --- | ---: |
'''+rows+'''

The original Atlas exercise media remains in the [shared release](https://github.com/susuky/productive-ui/releases/download/actual-candidates-341/atlas-static-media-325.tar.gz). Complete [Silver Room351 and Cue/Shoe346 packages](../verified-candidates-362/README.md) remain available from publication362.

The same installed359 files are used by the independent reviewers. [Integration record](../skill-integration-363/README.md) preserves the previous shipping package and complete changes.

Public entry copy, the human evidence page and llms.txt refer to the same source versions. Live application metadata is preserved. Google rank one remains unmet in the retained observation.
''')
(E/'release-notes.md').write_text('''Complete Skill359, Atlas358/368, Kanso365 and sealed independent product reviews361/364.

Each archive includes its full source or complete original evidence as named. Atlas368 adds no-edit draft preservation and mobile enlarged-text reflow. Kanso365 improves reading, full history and native Undo/Redo after reload, with complete final24/83/18 work.

The original independent scores remain Atlas35888/100 and Kanso35689/100. New candidates retain complete before/after material and await their own independent scores. Skill359 assessment remains in progress.
''')
print(json.dumps({'assets':assets,'complete':True},ensure_ascii=False),flush=True)
