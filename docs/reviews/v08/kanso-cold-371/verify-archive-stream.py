import tarfile,pathlib,sys,json
root=pathlib.Path(sys.argv[1]);archive=root/'.artifacts/kanso-cold-371/kanso371-independent-review.tar.gz';rows=[]
with tarfile.open(archive,mode='r|gz') as tf:
 for m in tf:
  if not m.isfile():continue
  p=root/m.name;exists=p.is_file();equal=exists;extra=False;read=0
  af=tf.extractfile(m)
  if exists:
   with p.open('rb') as lf:
    while True:
     chunk=af.read(1048576)
     if not chunk:break
     read+=len(chunk)
     if lf.read(len(chunk))!=chunk:equal=False
    extra=bool(lf.read(1))
  else:
   while af.read(1048576):pass
  rows.append({'path':m.name,'archiveBytes':m.size,'bytesRead':read,'allArchiveBytesEqualLivePrefix':equal,'liveHasAppendedBytes':extra,'exactFile':equal and not extra})
allowed='evidence/v08/kanso-cold-371/actions.jsonl'
unexpected=[r for r in rows if not r['exactFile'] and not (r['path']==allowed and r['allArchiveBytesEqualLivePrefix'] and r['liveHasAppendedBytes'])]
critical=['.artifacts/kanso-cold-371/complete-input-package.tar.gz','evidence/v08/kanso-cold-371/downloads/final-native-output.zip','docs/reviews/v08/kanso-cold-371/REVIEWER-START.md','docs/reviews/v08/kanso-cold-371/replay-actions.jsonl','evidence/v08/kanso-cold-371/source-binding.json']
names={r['path'] for r in rows}
result={'method':'One forward tar stream (r|gz); direct complete bytes compared without digests','archive':str(archive),'archiveBytes':archive.stat().st_size,'fileCount':len(rows),'uncompressedBytes':sum(r['archiveBytes'] for r in rows),'allArchiveBytesMatch':all(r['allArchiveBytesEqualLivePrefix'] for r in rows),'criticalFilesPresent':all(p in names for p in critical),'unexpectedDifferences':unexpected,'appendOnlyObservation':'The live actions.jsonl gained the packaging completion event after its archived snapshot. Every archived byte matches its live prefix.','files':rows}
(root/'evidence/v08/kanso-cold-371/archive-stream-readback.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in result.items() if k!='files'}))
