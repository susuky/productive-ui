from pathlib import Path
import json,shutil,subprocess
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas');W=R/'.artifacts/atlas-evolution-208';E=R/'evidence/v08/atlas-evolution-208';S=W/'source'
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4][:-1])<80
assert not S.exists()
paths=subprocess.check_output(['rg','--files','apps/web/src','packages'],cwd=A,text=True).splitlines()
paths+=['package.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts','scripts/offline-worker.ts','scripts/package-third-party-notices.ts','scripts/build-paths.ts']
inputs=[]
for rel in sorted(set(paths)):
 p=A/rel
 if not p.is_file() or p.is_symlink():continue
 q=S/rel;q.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,q);inputs.append({'path':rel,'bytes':p.stat().st_size})
(S/'node_modules').symlink_to(A/'node_modules',target_is_directory=True)
(W/'baseline-dist').symlink_to(R/'.artifacts/release-integration-202/atlas-dist-current',target_is_directory=True)
(E/'source-inputs.json').write_text(json.dumps({'source':str(S),'actualSourceRoot':str(A),'baselineDist':str(W/'baseline-dist'),'files':inputs,'disk':disk},indent=2))
print(json.dumps({'files':len(inputs),'source':str(S),'bytes':sum(p['bytes'] for p in inputs),'disk':disk}))
