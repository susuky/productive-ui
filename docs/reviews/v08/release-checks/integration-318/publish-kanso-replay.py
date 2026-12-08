from pathlib import Path
import json,shutil
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/integration-318-exact-source'
out=root/'evidence/v08/release-checks/integration-318'
pairs=[
('.artifacts/actual-refinement-323/frozen/kanso323-source-dist.tar.gz','evidence/v08/actual-refinement-323/replay/kanso323-source-dist.tar.gz'),
('.artifacts/actual-refinement-323/vite-owned.config.mts','docs/reviews/v08/actual-refinement-323/replay/vite-owned.config.mts'),
('.artifacts/actual-refinement-323/review-tools/launch-kanso.mjs','docs/reviews/v08/actual-refinement-323/replay/launch-kanso.mjs')]
copied=[]
for old,new in pairs:
    target=work/new
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(root/old,target)
    copied.append({'source':old,'published':new,'bytes':target.stat().st_size})
links={
'../../../../.artifacts/actual-refinement-323/frozen/kanso323-source-dist.tar.gz':'../../../../evidence/v08/actual-refinement-323/replay/kanso323-source-dist.tar.gz',
'../../../../.artifacts/actual-refinement-323/vite-owned.config.mts':'replay/vite-owned.config.mts',
'../../../../.artifacts/actual-refinement-323/review-tools/launch-kanso.mjs':'replay/launch-kanso.mjs'}
changes=[]
for name in ['IMPLEMENTATION-SEALED.md','REVIEWER-START.md','EVIDENCE-INDEX.md']:
    target=work/'docs/reviews/v08/actual-refinement-323'/name
    before=target.read_text()
    saved=out/'before-kanso-replay-links'/name
    saved.parent.mkdir(parents=True,exist_ok=True)
    saved.write_text(before)
    after=before
    count=0
    for old,new in links.items():
        count+=after.count(']('+old+')')
        after=after.replace(']('+old+')',']('+new+')')
    if not count: raise RuntimeError('Expected original replay link '+name)
    target.write_text(after)
    changes.append({'document':target.relative_to(work).as_posix(),'linkDestinationsChanged':count,'proseAndDataUnchanged':True})
large=work/'evidence/v08/actual-cold-298/main-trace.zip'
original=root/'evidence/v08/actual-cold-298/main-trace.zip'
if large.exists():
    assert original.is_file() and original.stat().st_size==109568796
    large.unlink()
(out/'kanso-replay-publication.json').write_text(json.dumps({'copied':copied,'documents':changes,'large298Trace':'Original retained in root evidence and published evidence-318 release asset; omitted from exact Git candidate.'},indent=2)+'\n')
print(json.dumps({'copiedFiles':len(copied),'bytes':sum(r['bytes'] for r in copied),'linksUpdated':sum(r['linkDestinationsChanged'] for r in changes)},indent=2))
