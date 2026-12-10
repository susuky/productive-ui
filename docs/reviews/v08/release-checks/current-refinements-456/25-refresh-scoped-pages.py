"""Refresh only changed selected files in the existing prospective source and Pages tree."""
from pathlib import Path
import contextlib,datetime,io,json,shutil,sys,time
root=Path.cwd();r=root/'docs/reviews/v08/release-checks/current-refinements-456';e=root/'evidence/v08/release-checks/current-refinements-456';a=root/'.artifacts/current-refinements-456'
tag=sys.argv[1] if len(sys.argv)>1 else '25'
assert tag.isdigit()
report_path=e/(tag+'-targeted-pages-refresh.json');assert not report_path.exists()
source=a/'scoped-source';destination=a/'built-site/productive-ui';assert source.is_dir() and destination.is_dir()
usage=shutil.disk_usage(root);assert 100*(usage.total-usage.free)/usage.total<80
scope=json.loads((r/'INTEGRATION-SCOPE.json').read_text())
release_policy=json.loads((r/'PUBLIC-RELEASE456-FILES.json').read_text())
allowed_owned=set(release_policy['files'])
excluded_native=set(release_policy['excludedNativeArchives'])
own=[file for file in release_policy['files'] if (root/file).is_file()]
scope['groups']=[g for g in scope['groups'] if g['name']!='release456-owned'];scope['groups'].append({'name':'release456-owned','files':sorted(own)})
scope['groups']=[{**group,'files':[file for file in group['files'] if file not in excluded_native and (not (file.startswith(r.relative_to(root).as_posix()+'/') or file.startswith(e.relative_to(root).as_posix()+'/')) or file in allowed_owned)]} for group in scope['groups']]
scope['files']=sorted({p for group in scope['groups'] for p in group['files']});scope['count']=len(scope['files'])
(r/'INTEGRATION-SCOPE.json').write_text(json.dumps(scope,indent=2)+'\n')
changed=[];copied=0
for relative in scope['files']:
    origin=root/relative;target=source/relative
    assert origin.is_file() and not origin.is_symlink(),relative
    value=origin.read_bytes()
    if target.is_file() and not target.is_symlink() and target.read_bytes()==value:continue
    target.parent.mkdir(parents=True,exist_ok=True)
    if target.is_symlink():target.unlink()
    target.write_bytes(value);changed.append(relative);copied+=len(value)
selected=[source/p for p in changed if p.startswith('docs/')]
# Reuse the existing complete runtime/archive discovery and exact transformation
# functions. Only destination creation and the final file iteration are narrowed.
builder=source/'scripts/build-pages.py';code=builder.read_text()
old='if destination.exists():\n    raise SystemExit(f"Destination already exists: {destination}")\ndestination.mkdir(parents=True)'
assert old in code
code=code.replace(old,'destination.mkdir(parents=True, exist_ok=True)',1)
prefix,body=code.split('\nfiles = 0\n',1)
assert body.count('for origin in all_files:')==1
body='files = 0\n'+body.replace('for origin in all_files:','for origin in selected_origins:',1)
namespace={'__name__':'__main__','__file__':str(builder),'selected_origins':selected}
previous_argv=sys.argv;sys.argv=[str(builder),'--destination',str(destination),'--revision','main']
started=time.monotonic()
try:
    with (e/(tag+'-targeted-pages-transform.log')).open('x') as log,contextlib.redirect_stdout(log):
        exec(compile(prefix,str(builder),'exec'),namespace)
        exec(compile(body,str(builder),'exec'),namespace)
finally:sys.argv=previous_argv
usage=shutil.disk_usage(root)
report={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':'Existing build-pages runtime/archive discovery and transformations; final copy loop restricted to changed selected docs files','baseFullBuild':'evidence/v08/release-checks/current-refinements-456/21-scoped-pages-build.json','source':source.relative_to(root).as_posix(),'pages':destination.relative_to(root).as_posix(),'selectedFiles':len(scope['files']),'changedSelectedFiles':changed,'copiedSourceBytes':copied,'transformedDocsFiles':len(selected),'publishedChangedFiles':namespace['files'],'milliseconds':round((time.monotonic()-started)*1000),'diskUsedPercent':100*(usage.total-usage.free)/usage.total,'additionalCompleteSiteCopies':0}
report_path.write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='changedSelectedFiles'}))
