"""Replay qualified226 complete native journeys against integrated229 dist."""
from pathlib import Path
import runpy,sys
ROOT=Path('/home/nvidia/ping/productive-ui')
sys.path.insert(0,str(ROOT/'docs/reviews/v08/kanso-offline-226'))
import native_support_qualified as support
support.ART=ROOT/'.artifacts/release-integration-231/kanso-native'
support.EVIDENCE=ROOT/'evidence/v08/release-checks/integration-231/kanso-native'
support.ART.mkdir(parents=True,exist_ok=True)
support.EVIDENCE.mkdir(parents=True,exist_ok=True)
for name in ['candidate-source','candidate-dist']:
    link=support.ART/name
    if not link.exists():link.symlink_to(ROOT/'.artifacts/kanso-search-layout-229'/name,target_is_directory=True)
sys.argv=[str(ROOT/'docs/reviews/v08/kanso-offline-226/native-replay-qualified.py'),'candidate','--attempt','final-1','--port','24632']
runpy.run_path(sys.argv[0],run_name='__main__')
