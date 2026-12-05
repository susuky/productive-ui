from pathlib import Path
import json,subprocess
from datetime import datetime,timezone
repo=Path('/home/nvidia/ping/productive-ui');raw=repo/'evidence/v08/release-integration-24'
paths=set()
manifest_reports=[]
for rel,key in [
('docs/reviews/v08/release-checks/home-25/public-manifest.json','files'),
('docs/reviews/v08/release-checks/home-26/public-manifest.json','files'),
('docs/reviews/v08/gear-8-followup/public-manifest.json','files'),
('docs/reviews/v08/ordinary-cold-23-followup/public-manifest.json','artifacts'),
('docs/reviews/v08/daily-cold-23/public-manifest.json','paths'),
('docs/reviews/v08/daily-cold-23-followup/public-manifest.json','files')]:
 value=json.loads((repo/rel).read_text())[key]
 entries=[x if isinstance(x,str) else x['path'] for x in value]
 paths.update(entries);paths.add(rel);manifest_reports.append({'manifest':rel,'listed':len(entries)})
review=repo/'docs/reviews/v08/ordinary-cold-24'
m=json.loads((review/'publication-manifest.json').read_text())
for item in m['files']:
 paths.add(str((review/item['public_path']).relative_to(repo)))
 paths.add(item['source'])
for name in m['metadata_files']:paths.add(str((review/name).relative_to(repo)))
manifest_reports.append({'manifest':'docs/reviews/v08/ordinary-cold-24/publication-manifest.json','listed':len(m['files'])})
native=(raw/'native21-public-paths.txt').read_text().splitlines();paths.update(x for x in native if x)
manifest_reports.append({'manifest':'docs/reviews/v08/native-cold-21/public-integration-files.txt','listed':len(native)})
for directory in ['docs/assets/daily-24-23','docs/reviews/v08/release-checks/refinement-24','evidence/v08/release-integration-24']:
 paths.update(str(p.relative_to(repo)) for p in (repo/directory).rglob('*') if p.is_file())
fixed=[
'README.md','README.zh-TW.md',
'docs/demo/demo.css','docs/demo/demo.js','docs/demo/finish.css','docs/demo/index.html','docs/demo/sw.js','docs/demo/v08.css','docs/index.html','docs/home.css','docs/site.css',
'docs/reviews/v08/README.md','docs/evidence/index.html','docs/cases/product-data.js','docs/cases/index.html','scripts/render-case-index.mjs',
'docs/cases/products/atlas/v08/iteration-24/merged-build.json','docs/cases/products/atlas/v08/iteration-24/deployment.json',
'docs/cases/products/kanso/v08/iteration-23/merged-build.json','docs/cases/products/kanso/v08/iteration-23/deployment.json',
'docs/studies/plain-brief-native/index.html','docs/studies/current-input/index.html',
'docs/apps/coffee-notes/app.js','docs/apps/coffee-notes/index.html','docs/apps/coffee-notes/mark.svg','docs/apps/coffee-notes/styles.css','docs/apps/coffee-notes/sw.js',
'docs/measurements.json','docs/assets/analytics-after.png','docs/assets/analytics-before.png','docs/assets/analytics-mobile.png','docs/assets/editor-after.png','docs/assets/editor-before.png','docs/assets/editor-mobile.png','docs/assets/inbox-after.png','docs/assets/inbox-mobile.png','docs/assets/site-mobile.png','docs/assets/site.png',
'docs/discoverability/published/google-ui-followup-20261205-24.json','docs/discoverability/published/indexnow-dispatch-306185.json','docs/discoverability/published/indexnow-response-306185.json','docs/discoverability/published/release-306185.json',
'skills/productive-ui/references/frontend-engineering.md','skills/productive-ui/references/interaction.md','skills/productive-ui/references/layout.md','skills/productive-ui/references/typography.md',
'evidence/v08/release-integration-23/root23-lifecycle.json']
paths.update(fixed)
for rel in paths:
 assert (repo/rel).is_file(),rel
 assert not any(x in rel for x in ['/private/','/.artifacts/','ordinary-cold-24-followup','daily-cold-24/','refinement-14/','plain-brief-pottery/refinement-9/','plain-brief-gear/refinement-9/']),rel
report={'preparedAt':datetime.now(timezone.utc).isoformat(),'manifests':manifest_reports,'pathCount':len(paths),'paths':sorted(paths)}
(raw/'publication-paths.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
paths.add('evidence/v08/release-integration-24/publication-paths.json')
(raw/'publication-paths.txt').write_text('\n'.join(sorted(paths))+'\n')
print('PUBLICATION_PATHS_READY',len(paths),'bytes',sum((repo/x).stat().st_size for x in paths))
print('MANIFESTS',json.dumps(manifest_reports))
