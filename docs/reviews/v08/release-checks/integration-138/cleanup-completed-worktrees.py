from pathlib import Path
from datetime import datetime,timezone
import json,subprocess
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-138'
paths=['native-cold-22/refinement2/worktree','native-cold-22/worktree','native-cold-38/worktree','native-refinement-40/worktree']
receipt={'startedAt':datetime.now(timezone.utc).isoformat(),'beforeDf':subprocess.run(['df','-P','/'],capture_output=True,text=True).stdout,'removed':[]}
for rel in paths:
 p=R/'.artifacts'/rel
 status=subprocess.run(['git','status','--porcelain','--untracked-files=all'],cwd=p,capture_output=True,text=True)
 ignored=subprocess.run(['git','ls-files','--others','--ignored','--exclude-standard'],cwd=p,capture_output=True,text=True)
 assert status.returncode==0 and not status.stdout and ignored.returncode==0 and not ignored.stdout,rel
 live=subprocess.run(['ps','-eo','pid,args'],capture_output=True,text=True).stdout.splitlines()
 assert not any(str(p) in line for line in live),rel
 head=subprocess.run(['git','rev-parse','HEAD'],cwd=p,capture_output=True,text=True).stdout.strip()
 branch=subprocess.run(['git','branch','--show-current'],cwd=p,capture_output=True,text=True).stdout.strip()
 size=int(subprocess.run(['du','-s','-B1',str(p)],capture_output=True,text=True).stdout.split()[0])
 result=subprocess.run(['git','worktree','remove',str(p)],cwd=R,capture_output=True,text=True)
 row={'path':str(p),'originalCommit':head,'retainedBranch':branch,'allocatedBytes':size,'exitCode':result.returncode,'stdout':result.stdout,'stderr':result.stderr}
 receipt['removed'].append(row)
 (E/'completed-worktree-cleanup.json').write_text(json.dumps(receipt,indent=2)+'\n')
 assert result.returncode==0,row
 assert subprocess.run(['git','show-ref','--verify','--quiet','refs/heads/'+branch],cwd=R).returncode==0
 print(json.dumps({'removed':rel,'allocatedBytes':size,'retainedBranch':branch}),flush=True)
receipt['finishedAt']=datetime.now(timezone.utc).isoformat()
receipt['afterDf']=subprocess.run(['df','-P','/'],capture_output=True,text=True).stdout
receipt['afterArtifactsDu']=subprocess.run(['du','-sh',str(R/'.artifacts')],capture_output=True,text=True).stdout
(E/'completed-worktree-cleanup.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps({'removedCount':len(receipt['removed']),'freedAllocatedBytes':sum(x['allocatedBytes'] for x in receipt['removed']),'afterArtifactsDu':receipt['afterArtifactsDu'],'afterDf':receipt['afterDf']}),flush=True)
