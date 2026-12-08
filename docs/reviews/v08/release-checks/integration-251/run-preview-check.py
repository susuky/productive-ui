from pathlib import Path
import json, os, shutil, subprocess, sys, tarfile
repo=Path("/home/nvidia/ping/productive-ui")
revision="b1766b3ecbd3e0e6bd0fb3529a57edf568fac5b0"
work=repo/".artifacts/release-integration-251/ci-preview-fix"
out=repo/"evidence/v08/release-checks/integration-251/ci-preview-fix"
work.mkdir(parents=True,exist_ok=False)
out.mkdir(parents=True,exist_ok=False)
archive=subprocess.Popen(["git","archive",revision,"docs","scripts/verify-demo.mjs","scripts/fixtures/stillwork-workspace.json","skills/productive-ui/scripts/measure-workspace.mjs"],cwd=repo,stdout=subprocess.PIPE)
with tarfile.open(fileobj=archive.stdout,mode="r|") as data:
    data.extractall(work,filter="data")
if archive.wait()!=0: raise SystemExit("git archive failed")
shutil.copyfile(repo/"scripts/verify-demo.mjs",work/"scripts/verify-demo.mjs")
(work/"node_modules").symlink_to(repo/"node_modules",target_is_directory=True)
env=os.environ.copy()
env.update({"BROWSER_CHANNEL":"chromium","DEMO_DOCS_ROOT":str(work/"docs"),"VERIFY_OUTPUT_DIR":str(out)})
node="/home/nvidia/.nvm/versions/node/v24.15.0/bin/node"
result=subprocess.run([node,str(work/"scripts/verify-demo.mjs")],cwd=work,env=env)
(out/"reproduction.json").write_text(json.dumps({"revision":revision,"change":"Two existing assertions now expect native h1 for original Markdown # headings; h2, paragraph, list, outline, save and reload assertions remain.","input":"git archive of exact published revision plus the two-assertion patch","outputDirectory":str(out.relative_to(repo)),"exitCode":result.returncode},indent=2)+"\n")
raise SystemExit(result.returncode)
