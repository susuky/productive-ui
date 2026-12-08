from pathlib import Path
import json, shutil, subprocess
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/integration-318-exact-source'
out=root/'evidence/v08/release-checks/integration-318'
cohorts=['actual-refinement-294','actual-cold-298','ordinary-refinement-300','actual-refinement-301','cue-refinement-303','cue-shoe-cold-305','ordinary-cold-306','shoe-refinement-307','actual-refinement-308','ordinary-refinement-309','cue-shoe-refinement-310','skill-evolution-311','actual-integration-312','actual-cold-313','ordinary-cold-315','interface-refinement-319','skill-evolution-321','actual-refinement-314','actual-refinement-323','cue-shoe-cold-316']
paths=set()
for cohort in cohorts:
    for prefix in ['docs/reviews/v08','evidence/v08']:
        base=work/prefix/cohort
        if not base.is_dir(): raise RuntimeError('Missing completed cohort '+str(base))
        paths.update(p.relative_to(work).as_posix() for p in base.rglob('*') if p.is_file())
for name in ['working-entry-owned-paths.json','readable-evidence-owned-paths.json']:
    paths.update(json.loads((out/name).read_text()))
paths.update(row['path'] for row in json.loads((root/'docs/reviews/v08/interface-refinement-319/source-files.json').read_text()))
paths.update(['docs/index.html','docs/cases/index.html','docs/cases/product-data.js','docs/work/preview.jpg','scripts/build-pages.py','scripts/test-build-pages.py','.github/workflows/pages.yml'])
for product,iteration in [('training-atlas','314'),('kanso','323')]:
    base=work/'docs/cases/products'/product/'v08'/('iteration-'+iteration)
    paths.update(p.relative_to(work).as_posix() for p in base.rglob('*') if p.is_file())
paths.update(row['destination'] for row in json.loads((out/'replay-link-closure.json').read_text())['copied'])
for prefix in ['docs/reviews/v08/release-checks/integration-318','evidence/v08/release-checks/integration-318']:
    base=root/prefix
    for p in base.rglob('*'):
        if not p.is_file() or p.is_symlink() or '__pycache__' in p.parts or p.name in {'promotion-paths.nul','promotion-manifest.json'}: continue
        relative=p.relative_to(root).as_posix()
        target=work/relative
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(p,target)
        paths.add(relative)
excluded={'evidence/v08/actual-cold-298/main-trace.zip'}
paths-=excluded
rows=[]
for relative in sorted(paths):
    source=work/relative
    if not source.is_file(): raise RuntimeError('Selected file missing '+relative)
    if source.is_symlink(): raise RuntimeError('Unexpected source link '+relative)
    size=source.stat().st_size
    if size>=100*1024*1024: raise RuntimeError('File requires release asset '+relative)
    rows.append({'path':relative,'bytes':size})
selected=out/'promotion-paths.nul'
selected.write_bytes(b''.join(row['path'].encode()+b'\0' for row in rows))
summary={'frozenSource':str(work),'selectedFiles':len(rows),'selectedBytes':sum(row['bytes'] for row in rows),'releasedLargeArchive':sorted(excluded),'files':rows}
(out/'promotion-manifest.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({key:value for key,value in summary.items() if key!='files'},ensure_ascii=False))
