from pathlib import Path
import os,shutil,json,tarfile
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/completed-reviews-386';E=R/'evidence/v08/release-checks/completed-reviews-386'
X=R/'examples/completed-reviews-386'
assert not X.exists();X.mkdir(parents=True)
for name in ['folio','silver-room']:shutil.move(str(D/'materials'/name),X/name)
p=D/'PUBLIC-MATERIAL.md';s=p.read_text()
for name in ['folio','silver-room']:
    s=s.replace('(materials/'+name+'/', '(https://github.com/susuky/productive-ui/blob/main/examples/completed-reviews-386/'+name+'/')
s=s.replace('blob/main/examples/completed-reviews-386/silver-room/source/)','tree/main/examples/completed-reviews-386/silver-room/source/)')
s=s.replace('blob/main/examples/completed-reviews-386/folio/app/)','tree/main/examples/completed-reviews-386/folio/app/)')
s=s.replace('From this directory:', 'From the repository root:')
s=s.replace('python3 materials/silver-room/server.py','python3 examples/completed-reviews-386/silver-room/server.py').replace('--source materials/silver-room/source','--source examples/completed-reviews-386/silver-room/source')
s=s.replace('From materials/folio:', 'From the repository root:').replace('python3 run.py --port 27141','python3 examples/completed-reviews-386/folio/run.py --port 27141')
p.write_text(s)
links=json.loads((E/'public-material-links.json').read_text())
for x in links:
    for name in ['folio','silver-room']:
        x['public']=x['public'].replace('docs/reviews/v08/release-checks/completed-reviews-386/materials/'+name+'/', 'examples/completed-reviews-386/'+name+'/')
(E/'public-material-links.json').write_text(json.dumps(links,indent=2)+'\n')
(E/'first-material-check-correction.json').write_text(json.dumps({'exitCode':1,'findings':['Folio /style.css','Folio /app.js'],'cause':'Original application is served at the root by its Python server, not a nested static Pages route.','correction':'Preserved exact original source and moved executable server examples to examples/completed-reviews-386; public guide uses repository links and complete root commands. Frozen product source unchanged.'},indent=2)+'\n')
profiles=[R/'.artifacts/skill-refinement-374/profile-main',R/'.artifacts/skill-refinement-374/profile-cold159']
live=[]
for c in Path('/proc').glob('[0-9]*/cmdline'):
    try:raw=c.read_bytes()
    except OSError:continue
    if any(str(p).encode() in raw for p in profiles):live.append(c.parent.name)
assert not live,live
removed=[]
for p in profiles:
    before=sum(x.stat().st_size for x in p.rglob('*')if x.is_file())
    shutil.rmtree(p);removed.append({'path':str(p.relative_to(R)),'beforeBytes':before,'afterBytes':0})
(E/'completed-folio-profile-cleanup.json').write_text(json.dumps({'matchingProcesses':live,'removed':removed,'reclaimedBytes':sum(x['beforeBytes']for x in removed),'preserved':'Complete source, native original/final day, media and necessary evidence.'},indent=2)+'\n')
with tarfile.open(R/'.artifacts/release-checks/verified-candidates-370/atlas364-phase1-complete-replay.tar.gz') as a:
    matches=[(m.name,m.size,m.linkname)for m in a if 'atlas-media/' in m.name and m.isfile()]
(E/'existing-catalog-archive-inspection.json').write_text(json.dumps({'archive':'atlas364-phase1-complete-replay.tar.gz','catalogFiles':len(matches),'catalogBytes':sum(x[1]for x in matches),'firstPaths':matches[:5]},indent=2)+'\n')
print('CATALOG',len(matches),sum(x[1]for x in matches),matches[:3])
print('MOVED_EXAMPLES',X,'CLEANED',sum(x['beforeBytes']for x in removed))
