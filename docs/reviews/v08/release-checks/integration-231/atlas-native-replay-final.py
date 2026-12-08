"""Replay the unchanged Atlas225 native journeys against the integrated 231 build."""
from pathlib import Path
import runpy, sys
ROOT=Path('/home/nvidia/ping/productive-ui')
sys.path.insert(0,str(ROOT/'docs/reviews/v08/atlas-draft-225'))
import replay_support
replay_support.ART=ROOT/'.artifacts/release-integration-231/atlas-native'
replay_support.EVIDENCE=ROOT/'evidence/v08/release-checks/integration-231/atlas-native'
replay_support.ART.mkdir(parents=True,exist_ok=True)
replay_support.EVIDENCE.mkdir(parents=True,exist_ok=True)
for name,target in [('candidate-source','atlas-source'),('candidate-dist','atlas-dist')]:
    link=replay_support.ART/name
    if not link.exists():
        link.symlink_to(ROOT/'.artifacts/release-integration-231'/target,target_is_directory=True)
sys.argv=[str(ROOT/'docs/reviews/v08/release-checks/integration-231/atlas-native-qualified-entry.py'),'candidate','--attempt','final-2','--port','24646']
runpy.run_path(sys.argv[0],run_name='__main__')
