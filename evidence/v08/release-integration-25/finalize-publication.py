from pathlib import Path
from datetime import datetime,timezone
from bs4 import BeautifulSoup
import json,shutil,subprocess
repo=Path('/home/nvidia/ping/productive-ui');raw=repo/'evidence/v08/release-integration-25'
hraw=repo/'evidence/v08/home-27-followup';hdocs=repo/'docs/reviews/v08/release-checks/home-27'
quality=json.loads((hraw/'quality-after-menu-entry.json').read_text())
remaining=json.loads((hraw/'remaining-existing-gates.json').read_text())
assert all(x['status']=='passed' for x in quality['checks'])
assert len(remaining)==4 and all(x['exitCode']==0 for x in remaining)
freeze=json.loads((hdocs/'freeze.json').read_text())
freeze['earlierSourceSnapshotRetained']='https://github.com/susuky/productive-ui/tree/main/evidence/v08/home-26-followup/source-after'
(hdocs/'freeze.json').write_text(json.dumps(freeze,indent=2)+'\n')
readme="""# Home 27: readable note search and an operated formatting menu

[Open the workspace](https://susuky.github.io/productive-ui/demo/?scene=editor&mode=after) · [Source freeze](freeze.json) · [Home 26 composition and complete-workspace evidence](../home-26/README.md)

Home 27 changes the note-search placeholder from #68788d to the existing darker green #526246 and updates its asset/cache versions. It keeps Home 26's working composition and all application behavior. The last independent workspace judgment remains the original Home 25 review; the new reviewer operates this separate candidate with its own content.

## Actual before and after

| Observed field | Home 26 | Home 27 |
|---|---:|---:|
| Search placeholder contrast | 4.165 | 6.076 |
| Desktop field | 206 × 44 px | 206 × 44 px |
| Phone field | 264.28125 × 44 px | 264.28125 × 44 px |

The observations used actual computed foreground and background colors at 1440×900 and390×640. Field text, value, position and dimensions were identical. [Measurements](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/placeholder-before-after.json).

| Desktop before | Desktop after |
|---|---|
| ![Original note search](../../../../../evidence/v08/home-27-followup/before-search-1440x900.png) | ![Readable note search](../../../../../evidence/v08/home-27-followup/after-search-1440x900.png) |

## Existing checks and original failures

The original release Check run [47548864321](https://github.com/susuky/productive-ui/actions/runs/47548864321) caught the 4.17 contrast ratio. Its complete failure log remains in the release record.

After the color repair, the original mobile-formatting probe measured Insert heading as0×0 inside the closed Document actions disclosure. Diagnostic measurements retain that observation. The app moves those secondary formatting commands into the existing phone menu. The corrected test opens its real native summary before measuring every original control. All five controls remain subject to the same44×44px and320px viewport-boundary assertions; none is filtered out. [Original diagnostics](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/quality-with-control-observations.json) · [Entry correction](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/formatting-gate-correction.json) · [Operated control results](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/quality-after-menu-entry.json).

The connected existing checks passed:21 demo journeys,12 quality checks,4 Arena checks,189 matching case views, and both initial/refined bookshop studies. A later local Chrome capture failed with Page.captureScreenshot before the Margin journeys. Its original log and report are retained. The unchanged Margin, queue, festival and audit-CLI gates subsequently completed with the CI's Playwright Chromium runtime; all four returned exit0. Margin recorded10 journeys and9 audits.

- [First complete-suite attempt](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/complete-existing-tests.log)
- [Corrected menu-entry run and original capture failure](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/complete-existing-tests-after-menu-entry.log)
- [Remaining CI-runtime results](https://github.com/susuky/productive-ui/blob/main/evidence/v08/home-27-followup/remaining-existing-gates.json)

The original Home26 source snapshot, all failed attempts and reviewer scores remain unchanged. Product source froze before the new independent review; documentation records verification without assigning a new score.
"""
# Use ordinary spacing in prose and keep measurements explicit.
for a,b in [('and390','and 390'),('as0×0','as 0×0'),('same44','same 44'),('and320','and 320'),('passed:21','passed: 21'),(',12',', 12'),(',4',', 4'),(',189',', 189'),('exit0','exit 0'),('recorded10','recorded 10'),('and9','and 9'),('Home26','Home 26')]:readme=readme.replace(a,b)
(hdocs/'README.md').write_text(readme)
paths=[str(p.relative_to(repo)) for root in [hraw,hdocs] for p in root.rglob('*') if p.is_file()]
if 'docs/reviews/v08/release-checks/home-27/public-manifest.json' not in paths:paths.append('docs/reviews/v08/release-checks/home-27/public-manifest.json')
(hdocs/'public-manifest.json').write_text(json.dumps({'createdAt':datetime.now(timezone.utc).isoformat(),'sourceFrozenAt':freeze['frozenAt'],'files':sorted(paths)},indent=2)+'\n')
p=repo/'docs/reviews/v08/README.md';text=p.read_text()
needle='[Home 26](release-checks/home-26/README.md) adds'
assert needle in text
text=text.replace(needle,'[Home 27](release-checks/home-27/README.md) retains Home 26’s',1)
text=text.replace('retains Home 26’s an ink selection','retains Home 26’s ink selection',1)
anchor='These separate implementations receive no replacement reviewer score.'
assert anchor in text
text=text.replace(anchor,'Home 27 also raises the observed note-search contrast from 4.165 to 6.076. These separate implementations receive no replacement reviewer score.\n\n[Coffee 14, pottery 9 and equipment 9](ordinary-cold-24-followup/builder-result.md) are now available. Coffee brings the existing provenance disclosure into initial view. Pottery retains the full original note behind an in-cell native disclosure and reduces the matched 1024 px default row from 1,210.25 to 176.50 px. Equipment carries its selected visual direction from first borrowing into the populated ledger. Actual native transfers retain complete original fields, IDs and relationships. A fresh independent reviewer is operating all three and Home 27.',1)
p.write_text(text)
p=repo/'docs/evidence/index.html';text=p.read_text()
text=text.replace('Home 26 improves the working composition and recovers 51 px around the enlarged range control; equipment 8 repairs the historical-note edit.','Home 27 retains the improved working composition and 51 px recovered around the enlarged range control, with readable search text. Coffee 14, pottery 9 and equipment 9 add a direct metadata entry, compact full-note disclosure and a coherent lending desk; their native transfers retain complete fields and relationships.')
text=text.replace('../reviews/v08/release-checks/home-26/README.md','../reviews/v08/release-checks/home-27/README.md').replace('Home 26 operations','Home 27 operations')
text=text.replace('../reviews/v08/gear-8-followup/README.md','../reviews/v08/ordinary-cold-24-followup/builder-result.md').replace('equipment repair</a>','three ordinary-product refinements</a>')
p.write_text(text)
# Collect only frozen owned artifacts and maintained implementation files.
publish=set(paths)
base=repo/'docs/reviews/v08/ordinary-cold-24-followup'
manifest=json.loads((base/'publication-manifest.json').read_text())
for item in manifest['files']:
 publish.add(str((base/item['published']).relative_to(repo)));publish.add(item['original'])
publish.add('docs/reviews/v08/ordinary-cold-24-followup/publication-manifest.json')
release=json.loads((base/'release-manifest.json').read_text())
publish.update(release['sourceFiles'])
for root in ['docs/studies/current-input/new-product/refinement-14','docs/studies/plain-brief-pottery/refinement-9','docs/studies/plain-brief-gear/refinement-9','evidence/v08/release-integration-25']:
 publish.update(str(p.relative_to(repo)) for p in (repo/root).rglob('*') if p.is_file())
publish.update(subprocess.check_output(['git','ls-files','--others','--exclude-standard','--','evidence/v08/release-integration-24'],cwd=repo,text=True).splitlines())
publish.update([
'.github/workflows/publish-skill.yml','scripts/verify-quality.mjs',
'docs/demo/v08.css','docs/demo/index.html','docs/demo/sw.js',
'docs/apps/coffee-notes/app.js','docs/apps/coffee-notes/index.html','docs/apps/coffee-notes/sw.js',
'docs/studies/current-input/index.html','docs/reviews/v08/README.md','docs/evidence/index.html',
'docs/assets/editor-after.png','docs/assets/site.png','docs/measurements.json','docs/quality-checks.json','docs/cases/product-checks.json',
'docs/discoverability/published/release-9ac805.json','docs/discoverability/published/indexnow-dispatch-9ac805.json','docs/discoverability/published/indexnow-response-9ac805.json','docs/discoverability/published/google-ui-followup-20261205-25.json'])
for name in publish:
 assert (repo/name).is_file(),name
 assert not any(s in name for s in ['/private/','/.artifacts/','/ordinary-cold-25/','/daily-cold-24/']),name
(raw/'publication-paths.json').write_text(json.dumps({'preparedAt':datetime.now(timezone.utc).isoformat(),'count':len(publish),'paths':sorted(publish)},ensure_ascii=False,indent=2)+'\n')
publish.add('evidence/v08/release-integration-25/publication-paths.json')
publish.add('evidence/v08/release-integration-25/publication-paths.txt')
(raw/'publication-paths.txt').write_text('\n'.join(sorted(publish))+'\n')
print('RELEASE25_READY',len(publish),'paths')
