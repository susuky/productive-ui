import os,sys
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
name=sys.argv[1]
base=root/'.artifacts/actual-cold-258'
if name.startswith('atlas'):
 state=base/name
 argv=['python3',str(root/'docs/reviews/v08/actual-refinement-257/start-private-atlas.py'),'--dist',str(root/'.artifacts/actual-refinement-257/atlas-dist'),'--state',str(state),'--port',sys.argv[2],'--backend-root',str(root/'.artifacts/actual-refinement-257/atlas-source')]
 os.execvp(argv[0],argv)
else:
 env=dict(os.environ)
 env.update(DATA_DIR=str(base/name),PORT=sys.argv[2],PREVIEW_PORT=sys.argv[3],KANSO_DIST_DIR=str(root/'.artifacts/actual-integration-255/kanso-dist'),KANSO_ACCESS_TOKEN='')
 os.chdir(root/'.artifacts/actual-integration-255/kanso-source')
 os.execve('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node',['node',str(root/'.artifacts/actual-integration-255/kanso-runtime-independent.mjs')],env)
