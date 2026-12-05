import pathlib, shutil, tempfile, sqlite3, subprocess, json, datetime
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
private=pathlib.Path(tempfile.mkdtemp(prefix='daily-and-mature-fixes-18-'))
old=pathlib.Path('/tmp/daily-and-mature-cold-18-m3868q2_')
for name in ['atlas','kanso']:
 shutil.copytree(old/name,private/name)
src=sqlite3.connect('file:'+str(old/'atlas.sqlite')+'?mode=ro',uri=True)
dst=sqlite3.connect(private/'atlas.sqlite');src.backup(dst);src.close();dst.close()
files={
 'atlas':('training-atlas','iteration-19',['apps/web/src/components/TodayOverview.css','apps/web/src/components/TodayOverview.tsx','apps/web/src/pages/Journal.css','apps/web/src/pages/Training.tsx','apps/web/src/components/WorkoutForm.tsx','apps/web/src/components/WorkoutForm.css']),
 'kanso':('kanso','iteration-18',['src/App.tsx','src/components/CanvasEditor.tsx','src/components/canvas-focus.css','src/components/active-workspace.css','src/styles.css','src/workspace-modern.css'])
}
for product,(repo,iteration,paths) in files.items():
 D=ROOT/'docs/cases/products'/product/'v08'/iteration
 E=ROOT/'evidence/v08'/(product+'-'+iteration)
 D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
 for path in paths:
  out=D/'source-before'/path;out.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(pathlib.Path('/home/nvidia/ping')/repo/path,out)
 status=subprocess.run(['git','status','--short'],cwd='/home/nvidia/ping/'+repo,text=True,capture_output=True)
 (D/'baseline-status.txt').write_text(status.stdout)
 (E/'setup.json').write_text(json.dumps({'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'privateDirectory':str(private),'sourceBeforeFiles':paths,'reviewVerdictPreserved':True},indent=2)+'\n')
print(json.dumps({'privateDirectory':str(private)}))
