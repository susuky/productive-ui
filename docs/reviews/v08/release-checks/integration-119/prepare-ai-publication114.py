"""Create an append-only public observation for the published Productive UI package."""
from pathlib import Path
from datetime import datetime,timezone
import json
A=Path('/home/nvidia/ping/ai-discoverability')
old=A/'examples/productive-ui/publication-91/observe-release.py'
out=A/'examples/productive-ui/publication-114'
assert not out.exists(),'Observation directory already exists'
out.mkdir(parents=True)
script=old.read_text().replace("publication-91/release","publication-114")
lines=script.splitlines()
expected={'work/':['stillwork43.jpg','manri9.jpg','bookshop7.jpg','kanso105-writing.png','atlas104.png'],'demo/':['integration109'],'studies/plain-brief-photography/':['integration109','owner-config.js'],'studies/plain-brief-bookshop/':['refinement-7/','bookshop-refinement-7-offline.zip'],'compare/':['kanso-cold-106/phase2.md','skill-evolution-114/README.md','436 matched real-product views'],'cases/':['88.5','iteration-104/README.md']}
artifacts=['docs/reviews/v08/skill-evolution-114/README.md','docs/reviews/v08/skill-evolution-114/source.patch','evidence/v08/skill-evolution-114/verification.json','evidence/v08/skill-evolution-114/installed-cli-probes.json','docs/reviews/v08/kanso-cold-106/phase2.md','evidence/v08/kanso-cold-106/phase2/novice-final-result.json','docs/reviews/v08/release-checks/integration-108/README.md','docs/reviews/v08/kanso-evolution-105/INTEGRATION.md']
assert sum(line.startswith('expected=') for line in lines)==1
assert sum(line.startswith('artifacts=') for line in lines)==1
lines=[('expected='+repr(expected)) if line.startswith('expected=') else ('artifacts='+repr(artifacts)) if line.startswith('artifacts=') else line for line in lines]
(out/'observe-public.py').write_text('\n'.join(lines)+'\n')
(out/'observation-scope.json').write_text(json.dumps({'preparedAt':datetime.now(timezone.utc).isoformat(),'sourceCommit':'d724f3ccd43e3a7c57f68321a2dcc1beda29ef98','method':'Same packaged parser and21-route public-response checks as publication91; current release markers and8exact source links. Same12-page bounded crawl runs separately.','expectedReleaseMarkers':expected,'exactPublishedEvidencePaths':artifacts,'previousObservation':'../publication-91/README.md','googleMeasurement':'Previous successful direct Google observation is retained at../publication-91/google-ui-observation.json; no new rank assigned by HTTP audit.'},ensure_ascii=False,indent=2)+'\n')
print('AI_PUBLICATION114_PREPARED',out,flush=True)
