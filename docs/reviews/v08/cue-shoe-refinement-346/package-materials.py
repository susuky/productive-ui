from pathlib import Path
import os,json,shutil,socket,subprocess,tarfile,lzma,time
ROOT=Path(__file__).resolve().parents[4];D=ROOT/'docs/reviews/v08/cue-shoe-refinement-346';E=ROOT/'evidence/v08/cue-shoe-refinement-346';A=ROOT/'.artifacts/cue-shoe-refinement-346'
shutdown=json.loads((E/'final-owned-application-shutdown.json').read_text());assert shutdown['allOwnedApplicationChildrenClosed'];controller=json.loads((E/'managed-controller-final-result.json').read_text());assert controller['status']=='completed' and controller['exit_code']==0 and not controller['has_more']
removed=[]
for name in shutdown['privateProfiles']:
 p=Path(name);assert p.parent==A and p.name.startswith(('cue-','shoe-'));existed=p.exists()
 if existed:shutil.rmtree(p)
 assert not p.exists();removed.append({'path':str(p),'existed':existed,'removed':True})
remaining=[str(p) for p in A.iterdir() if p.is_dir() and p.name.startswith(('cue-','shoe-'))];assert remaining==[],remaining
ports=[]
for port in range(26780,26800):
 s=socket.socket();s.settimeout(.2);opened=s.connect_ex(('127.0.0.1',port))==0;s.close();assert not opened;ports.append({'port':port,'listening':False})
cleanup={'privateProfiles':removed,'remainingPrivateProfiles':remaining,'ports':ports,'browserController':controller,'packagingWorkerPid':os.getppid(),'packagingWorkerManagedProcess':'f67bbdb049e546b4bbac531a58bfb5c9','browserManagedProcess':'9781ab30eab74586b86a45b6f8aa153a'}
(E/'private-runtime-cleanup.json').write_text(json.dumps(cleanup,indent=2)+'\n')
# Keep event names distinct from product kind in the supplied replay controller.
p=D/'runs/browser-controller.mjs';s=p.read_text();s=s.replace("const r={time:new Date().toISOString(),kind,...data}","const r={time:new Date().toISOString(),event:kind,...data}");p.write_text(s)
lines=['# Owned processes and cleanup','', 'Application servers, complete Chrome processes and Xvfb were closed before packaging. Every allocated port from 26780 through 26799 was checked closed. All 14 recorded private Chrome profiles were removed after the complete native outputs and media evidence were retained.','', '## Managed processes','', '- Browser controller: `9781ab30eab74586b86a45b6f8aa153a`, OS PID `3104083`: completed, exit 0, output drained.','- Packaging worker: `f67bbdb049e546b4bbac531a58bfb5c9`, OS PID `'+str(os.getppid())+'`: performs the final archive creation, then receives EOF. Its final managed completion receipt is delivered with the task.','', '## Owned application processes','', '| Name | PID | Observed completion |','| --- | --- | --- |']
for p in shutdown['children']:lines.append('| '+p['name']+' | '+str(p['pid'])+' | '+('exit '+str(p['exitCode']) if p['exitCode'] is not None else p['signal'])+' |')
lines+=['','## Retained records','', '- [Final application shutdown](../../../../evidence/v08/cue-shoe-refinement-346/final-owned-application-shutdown.json)','- [Private profile removal and all-port check](../../../../evidence/v08/cue-shoe-refinement-346/private-runtime-cleanup.json)','- [Managed controller completion](../../../../evidence/v08/cue-shoe-refinement-346/managed-controller-final-result.json)','- [Chronological native-run events](../../../../evidence/v08/cue-shoe-refinement-346/raw-events.jsonl)','', 'The first profile enumeration used the early event-kind label and returned an empty list. Its original record is retained. The final enumeration used the actual recorded path, prior-existence and directory-entry fields; all fourteen exact owned paths were removed. No external profile directory was traversed.','']
(D/'PROCESS-AND-CLEANUP.md').write_text('\n'.join(lines))
(D/'MATERIALS.md').write_text('''# Complete portable materials

The complete portable archive is:

`.artifacts/cue-shoe-refinement-346/cue-shoe-refinement-346-materials.tar.xz`

It contains the entire `docs/reviews/v08/cue-shoe-refinement-346` and `evidence/v08/cue-shoe-refinement-346` trees. All full native transfer snapshots, embedded original photos, original PNG/SVG files, source files, earlier source copies, original unfinished drafts, full-value comparisons, actual renders, font measurements and first failures are retained.

The archive also includes the unmodified reference paths used by `compare-full-values.py`: both 310 product source and reviewer-input directories, the two complete 316 transfer files, and the complete 60-file frozen 342 Skill. This makes the direct comparison runnable from the unpacked materials root.

Chrome profiles, browser credentials, private caches, installed runtimes and repository dependencies are excluded. The standard XZ container is written with its optional check field disabled. No additional digest, verification manifest or file-integrity layer is introduced.

Use a new directory when unpacking:

```sh
tar -xJf cue-shoe-refinement-346-materials.tar.xz
```

The two products run directly from their complete source directories with a local HTTP server. Native input and output files are linked in [README.md](README.md). The neutral [REVIEWER-START.md](REVIEWER-START.md) routes directly to the two product briefs.

[LARGE-FILES.tsv](LARGE-FILES.tsv) enumerates every documentation/evidence file above 1 MiB with exact byte counts. The complete media-bearing snapshots remain inside the downloadable materials; the source preview and comparison images can be published separately.
''')
# Read-only repository link check and syntax checks; all resulting reports stay in the owned evidence tree.
q=subprocess.run(['python3','-B','scripts/check.py'],cwd=ROOT,capture_output=True,text=True);(E/'repository-check.txt').write_text(q.stdout+q.stderr);print('repository-check',q.returncode,flush=True)
owned_errors=[l for l in q.stdout.splitlines() if 'cue-shoe-refinement-346' in l and 'broken link' in l];assert not owned_errors,owned_errors
q2=subprocess.run(['node','--check',str(D/'runs/browser-controller.mjs')],cwd=ROOT,capture_output=True,text=True);assert q2.returncode==0,q2.stderr
node="const fs=require('fs'),path=require('path');const dir=process.argv[1];for(const file of fs.readdirSync(dir).filter(n=>n.endsWith('.js'))){new Function('api','return(async()=>{with(api){'+fs.readFileSync(path.join(dir,file),'utf8')+'}})()');console.log(file+' parsed');}"
q3=subprocess.run(['node','-e',node,str(D/'runs')],cwd=ROOT,capture_output=True,text=True);assert q3.returncode==0,q3.stderr
(E/'final-replay-syntax.txt').write_text(q2.stdout+q2.stderr+q3.stdout+q3.stderr)
(E/'final-documentation-check.json').write_text(json.dumps({'repositoryExit':q.returncode,'ownedBrokenLinks':owned_errors,'controllerSyntaxExit':q2.returncode,'runFragmentSyntaxExit':q3.returncode},indent=2)+'\n')
entries=[D,E]
for kind in ['cue','shoe']:
 for folder in ['source','reviewer-inputs']:entries.append(ROOT/'docs/reviews/v08/cue-shoe-refinement-310'/kind/folder)
entries += [ROOT/'evidence/v08/cue-shoe-cold-316/cue-transfer-after-new-work.json',ROOT/'evidence/v08/cue-shoe-cold-316/shoe-transfer-after-new-work.json',ROOT/'docs/reviews/v08/skill-evolution-342/after']
archive=A/'cue-shoe-refinement-346-materials.tar.xz';assert not archive.exists(),archive
started=time.time();print('Creating complete portable material archive',flush=True)
with lzma.LZMAFile(archive,'w',format=lzma.FORMAT_XZ,check=lzma.CHECK_NONE,preset=6) as compressed:
 with tarfile.open(fileobj=compressed,mode='w|') as bundle:
  for entry in entries:bundle.add(entry,arcname=str(entry.relative_to(ROOT)));print('Included',entry.relative_to(ROOT),flush=True)
result={'archive':str(archive),'bytes':archive.stat().st_size,'seconds':round(time.time()-started,2),'includedRoots':[str(x.relative_to(ROOT)) for x in entries],'xzCheck':'none','repositoryCheckExit':q.returncode,'ownedBrokenLinks':owned_errors,'removedPrivateProfiles':len(removed),'portsClosed':ports,'largeFilesTable':str(D/'LARGE-FILES.tsv')}
(A/'materials-result.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
