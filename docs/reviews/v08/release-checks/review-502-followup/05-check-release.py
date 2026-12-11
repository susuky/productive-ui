"""Run maintained checks over the exact pending publication and installed Skill."""
from pathlib import Path
import contextlib,datetime,io,json,re,subprocess
root=Path.cwd()
r=root/"docs/reviews/v08/release-checks/review-502-followup"
e=root/"evidence/v08/release-checks/review-502-followup"
a=root/".artifacts/review-502-followup"
out=e/"05-release-checks.json"
assert not out.exists(),"Read the previous maintained-check result before repeating."
manifestPath=r/"PUBLIC-MANIFEST.json"
manifest=json.loads(manifestPath.read_text())
scope=set(manifest["files"])
scope.update([str((r/"02-run-browser-checks.py").relative_to(root)),str((r/"03-views.mjs").relative_to(root)),str((r/"04-pages.mjs").relative_to(root)),str((r/"05-check-release.py").relative_to(root)),str((r/"06-stage-scope.py").relative_to(root)),str((r/"07-commit-push.py").relative_to(root)),"docs/cases/index.html",str((e/"02-browser-checks.json").relative_to(root)),str((e/"case-render/static-case-render.json").relative_to(root)),str((e/"03-targeted-viewer/results.json").relative_to(root)),str((e/"04-pages/results.json").relative_to(root)),str(out.relative_to(root))])
browser=json.loads((e/"02-browser-checks.json").read_text())
assert browser["passed"] and browser["cleanup"]["portClosed"] and browser["cleanup"]["displayRemoved"]
views=json.loads((e/"03-targeted-viewer/results.json").read_text())
pages=json.loads((e/"04-pages/results.json").read_text())
assert views["passed"] and pages["passed"]
for row in views["views"]:
 if row.get("screenshot"):scope.add(str((e/"03-targeted-viewer"/row["screenshot"]).relative_to(root)))
for row in pages["pages"]+pages["homePages"]:scope.add(row["screenshot"])
scope.update([str((e/"04-pages/home-390-kanso.png").relative_to(root)),str((e/"04-pages/home-320-kanso-overview.png").relative_to(root))])
manifest["files"]=sorted(scope)
manifestPath.write_text(json.dumps(manifest,indent=2)+"\n")
record={"startedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),"steps":[],"passed":False}
def run(name,argv):
 with (a/(name+".log")).open("xb") as log:
  result=subprocess.run(argv,cwd=root,stdout=log,stderr=subprocess.STDOUT,timeout=180)
 record["steps"].append({"name":name,"command":argv,"exitCode":result.returncode})
 assert result.returncode==0,name
try:
 for i,file in enumerate(["docs/site.js","docs/cases/product-data.js",str((r/"01-integrate-products.mjs").relative_to(root)),str((r/"03-views.mjs").relative_to(root)),str((r/"04-pages.mjs").relative_to(root))]):
  run("syntax-"+str(i),["node","--check",file])
 run("workspace-check",["python3","scripts/check.py"])
 checker=(root/"scripts/check.py").read_text()
 original=subprocess.run(["git","show","HEAD:scripts/check.py"],cwd=root,capture_output=True,text=True,check=True).stdout
 assert checker==original,"Use the unchanged maintained checker."
 tracked={p.decode() for p in subprocess.run(["git","ls-files","-z"],cwd=root,capture_output=True,check=True).stdout.split(b"\0") if p}
 published={root/p for p in tracked|scope if (root/p).is_file() or p==str(out.relative_to(root))}
 directories={parent for file in published for parent in file.parents if parent==root or root in parent.parents}
 originalExists,originalGlob=Path.exists,Path.glob
 def scopedExists(p):
  absolute=p.absolute()
  return absolute in published or absolute in directories if absolute==root or root in absolute.parents else originalExists(p)
 def scopedGlob(p,pattern):return (file for file in originalGlob(p,pattern) if file.absolute() in published)
 stream=io.StringIO();exitCode=0
 try:
  Path.exists=scopedExists;Path.glob=scopedGlob
  with contextlib.redirect_stdout(stream):
   try:exec(compile(checker,str(root/"scripts/check.py"),"exec"),{"__file__":str(root/"scripts/check.py"),"__name__":"__main__"})
   except SystemExit as error:exitCode=error.code or 0
 finally:Path.exists=originalExists;Path.glob=originalGlob
 (a/"tracked-publication-check.log").write_text(stream.getvalue())
 warning=re.search(r"Retained (\d+) broken links",stream.getvalue())
 record["trackedPublicationCheck"]={"exitCode":exitCode,"checkerUnchanged":True,"publishedFileCount":len(published),"retainedArchivedWarnings":int(warning.group(1)) if warning else 0}
 assert exitCode==0,"Read tracked-publication-check.log; workspace-only targets do not enter the public scope."
 mapping=json.loads((root/"docs/reviews/v08/release-checks/current-refinements-456/FINAL-SKILL496-INPUT.json").read_text())
 rows=[{"path":row["relativePath"],"bytes":(root/row["destination"]).stat().st_size,"equal":(root/row["source"]).read_bytes()==(root/row["destination"]).read_bytes()} for row in mapping["copyFiles"]]
 record["shipping"]={"candidate":496,"files":len(rows),"bytes":sum(row["bytes"] for row in rows),"allCompleteBytesEqual":all(row["equal"] for row in rows)}
 assert record["shipping"]=={"candidate":496,"files":68,"bytes":799148,"allCompleteBytesEqual":True}
 record["passed"]=True
finally:
 record["finishedAt"]=datetime.datetime.now(datetime.timezone.utc).isoformat()
 out.write_text(json.dumps(record,indent=2)+"\n")
 print(json.dumps(record),flush=True)
