from pathlib import Path
import shutil,difflib,json,datetime
root=Path('/home/nvidia/ping/productive-ui')
apps={
 'atlas':{'repo':Path('/home/nvidia/ping/training-atlas'),'iteration':'19','candidate':'candidate4','files':['apps/web/src/components/TodayOverview.css','apps/web/src/pages/Journal.css','apps/web/src/pages/Training.tsx','apps/web/src/components/WorkoutForm.tsx']},
 'kanso':{'repo':Path('/home/nvidia/ping/kanso'),'iteration':'18','candidate':'candidate3','files':['src/App.tsx','src/components/CanvasEditor.tsx','src/components/active-workspace.css','src/workspace-modern.css']}
}
at=datetime.datetime.now(datetime.timezone.utc).isoformat()
for name,a in apps.items():
 d=root/'docs/cases/products'/name/'v08'/('iteration-'+a['iteration']);e=root/'evidence/v08'/(name+'-iteration-'+a['iteration'])
 patch=''
 for rel in a['files']:
  before=(d/'source-before'/rel).read_text();after=(a['repo']/rel).read_text()
  dest=d/'source-after'/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(after)
  patch+=''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
 (d/'change.patch').write_text(patch)
 candidate=Path('/tmp/'+name+'-v08/dist-iteration'+a['iteration']+'-'+a['candidate'])
 final=Path('/tmp/'+name+'-v08/dist-iteration'+a['iteration']+'-final')
 if final.exists():raise RuntimeError('Final output already exists: '+str(final))
 shutil.copytree(candidate,final)
 for path in [final,*final.rglob('*')]:path.chmod(0o755 if path.is_dir() else 0o644)
 record={'at':at,'repository':str(a['repo']),'files':a['files'],'patch':str(d/'change.patch'),'sourceBefore':str(d/'source-before'),'sourceAfter':str(d/'source-after'),'candidate':str(candidate),'finalBuild':str(final),'originalReview':'docs/reviews/v08/daily-and-mature-cold-18/first-verdict.md','originalVerdictUnchanged':True,'newScores':False}
 (d/'source-freeze.json').write_text(json.dumps(record,indent=2)+'\n')
 print(name,len(a['files']),'source files frozen;',final)
