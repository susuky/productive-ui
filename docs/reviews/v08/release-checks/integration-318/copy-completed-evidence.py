from pathlib import Path
import json,shutil,time
root=Path('/home/nvidia/ping/productive-ui')
work=root/'.artifacts/integration-318-exact-source'
out=root/'evidence/v08/release-checks/integration-318'
cohorts=['actual-refinement-294','actual-cold-298','ordinary-refinement-300','actual-refinement-301','cue-refinement-303','cue-shoe-cold-305','ordinary-cold-306','shoe-refinement-307','actual-refinement-308','ordinary-refinement-309','cue-shoe-refinement-310','skill-evolution-311','actual-integration-312','actual-cold-313','ordinary-cold-315','interface-refinement-319','skill-evolution-321']
excluded_parts={'private','profiles','profile','node_modules','.git','__pycache__','traces'}
rows=[];excluded=[]
for cohort in cohorts:
 group=[]
 for prefix in ['docs/reviews/v08','evidence/v08']:
  source=root/prefix/cohort
  if not source.exists():raise RuntimeError('Missing completed cohort '+str(source))
  for path in sorted(source.rglob('*')):
   if not path.is_file():continue
   relative=path.relative_to(root)
   local=path.relative_to(source)
   if any(part.lower() in excluded_parts for part in local.parts) or path.suffix.lower() in {'.pyc','.db','.sqlite','.sqlite3','.db-wal','.db-shm'}:
    excluded.append({'path':str(relative),'bytes':path.stat().st_size});continue
   destination=work/relative;destination.parent.mkdir(parents=True,exist_ok=True)
   if destination.exists() and destination.read_bytes()!=path.read_bytes():raise RuntimeError('Prepared path differs: '+str(relative))
   if not destination.exists():shutil.copy2(path,destination)
   group.append({'path':str(relative),'bytes':path.stat().st_size})
 rows.extend(group)
 print(json.dumps({'cohort':cohort,'files':len(group),'bytes':sum(x['bytes'] for x in group)}),flush=True)
(out/'completed-evidence-copy.json').write_text(json.dumps({'copied':rows,'excludedDisposableRuntime':excluded},indent=2)+'\n')
print(json.dumps({'complete':True,'files':len(rows),'bytes':sum(x['bytes'] for x in rows),'excluded':len(excluded)}),flush=True)
