from pathlib import Path
import difflib,subprocess,datetime,json
here=Path(__file__).resolve().parent
repo=here.parents[2]
base='df4704cda175daaccc944a9a42331c7d8a996340'
def git(*args):return subprocess.check_output(['git',*args],cwd=repo,text=True)
files=['docs/apps/mend/assets/app.js','docs/apps/mend/index.html','docs/apps/mend/README.md','scripts/work-products/mend-test.mjs']
patch=[]
for f in files:
 before=git('show',base+':'+f)
 after=(here/('mend-test.mjs' if f==files[-1] else 'tx2/'+f)).read_text()
 patch.append(''.join(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='a/'+f,tofile='b/'+f)))
(here/'final-product.patch').write_text(''.join(patch[:-1]))
(here/'final-maintained.patch').write_text(''.join(patch))
stamp={'base':base,'maintainedHeadBeforeApply':git('rev-parse','HEAD').strip(),'isolated':'tx2/docs/apps/mend','version':'workspace-transaction','test':'mend-test.mjs','files':files,'productPatch':'final-product.patch','maintainedPatch':'final-maintained.patch','baselineFailedPatch':'frozen-candidate.patch','createdAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
(here/'freeze.json').write_text(json.dumps(stamp,ensure_ascii=False,indent=2)+'\n')
