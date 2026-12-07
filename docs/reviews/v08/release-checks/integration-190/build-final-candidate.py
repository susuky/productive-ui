#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,shutil,difflib,re
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-190';E=R/'evidence/v08/release-checks/integration-190';W=R/'.artifacts/release-integration-190'
S=W/'source-final';B=W/'dist-final';before_source=W/'source-merged'
assert not S.exists()
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[1].split()[4].strip('%'))<80
shutil.copytree(before_source,S,symlinks=True)
p=S/'apps/web/src/lib/offline-backup.ts';before=p.read_text()
old="            await ctx.repo.meta(cacheKey, { file: staged.file, cursor, privacyGeneration: generation }, generation);"
new="""            // Own the cached bytes before the temporary OPFS file is disposed.
            // Each JavaScript buffer stays within the existing native chunk size.
            const blocks: Blob[] = [];
            for await (const bytes of blobBytes(staged.file)) {
                active(current);
                blocks.push(new Blob([bytes as BlobPart]));
            }
            await ctx.repo.meta(cacheKey, { file: new Blob(blocks, { type: staged.file.type }), cursor, privacyGeneration: generation }, generation);"""
assert before.count(old)==1
after=before.replace(old,new)
(E/'opfs-cache-before.ts').write_text(before);(E/'opfs-cache-after.ts').write_text(after)
p.write_text(after)
(D/'opfs-cache-lifetime.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/apps/web/src/lib/offline-backup.ts',tofile='b/apps/web/src/lib/offline-backup.ts')))
changed=[str(p.relative_to(S))for p in S.rglob('*')if p.is_file()and not p.is_symlink()and(before_source/p.relative_to(S)).is_file()and p.read_bytes()!=(before_source/p.relative_to(S)).read_bytes()]
assert changed==['apps/web/src/lib/offline-backup.ts'],changed
build=(D/'build-merged-thin.mjs').read_text().replace(str(before_source),str(S)).replace('atlas-merged-190-','atlas-final-190-')
(D/'build-final-thin.mjs').write_text(build)
results=[]
for name,args in [('build',['node','--experimental-transform-types',str(D/'build-final-thin.mjs'),str(B)]),('typecheck',['node',str(A/'node_modules/typescript/bin/tsc'),'--noEmit'])]:
 with (E/(name+'-final.log')).open('w')as log:result=subprocess.run(args,cwd=S,stdout=log,stderr=subprocess.STDOUT)
 results.append({'name':name,'exitCode':result.returncode,'log':str(E/(name+'-final.log'))});print('FINAL190_GATE',json.dumps(results[-1]),flush=True)
 if result.returncode:break
out={'at':datetime.now(timezone.utc).isoformat(),'results':results,'complete':len(results)==2 and all(x['exitCode']==0 for x in results),'changedFromMerged':changed,'productSourceMutated':False,'priorMergedSourceAndDistPreserved':True}
if out['complete']:out['entries']=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(B/'index.html').read_text())
(E/'final-build-results.json').write_text(json.dumps(out,indent=2)+'\n')
print('FINAL190_RESULT',json.dumps(out),flush=True)
assert out['complete']
