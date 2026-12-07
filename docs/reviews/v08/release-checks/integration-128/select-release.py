from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,sys
R=Path("/home/nvidia/ping/productive-ui")
D=R/"docs/reviews/v08/release-checks/integration-128";E=R/"evidence/v08/release-checks/integration-128"
completed=["kanso-cold-118","atlas-cold-123","skill-evolution-125"]
trees=[f"{base}/{name}" for name in completed for base in ["docs/reviews/v08","evidence/v08"]]
trees+=["docs/reviews/v08/release-checks/integration-128","evidence/v08/release-checks/integration-128"]
singles=["README.md","README.zh-TW.md","docs/reviews/v08/README.md","docs/cases/index.html","docs/cases/product-data.js","docs/compare/index.html","skills/productive-ui/scripts/design-catalog.py","skills/productive-ui/references/brand-production.md"]
singles+=["evidence/v08/release-checks/integration-124/"+n for n in ["release124-ci-current.json","release124-ci-final.json","release124-ci-initial.json","release124-commit.json","release124-commit.log","release124-diff-check.log","release124-push.log","release124-source-diff-check.log","release124-stage.log","release124-stat.log","select-release-process.log"]]
excluded={"__pycache__","node_modules",".git","private","profile","profiles","Cache","GPUCache","runtime-db"}
paths=set(singles)
for tree in trees:
    base=R/tree;assert base.is_dir(),tree
    for p in base.rglob("*"):
        if not p.is_file() or p.is_symlink():continue
        rel=p.relative_to(R)
        if p.name in {"release128-files.json","select-release-process.log"}:continue
        if any(x in excluded for x in rel.parts) or p.suffix in {".pyc",".db",".sqlite",".sqlite3"} or p.name.endswith(("-wal","-shm")):continue
        paths.add(str(rel))
for rel in paths:assert (R/rel).is_file(),rel
assert not any(x in p for p in paths for x in ["ordinary-evolution-122","ordinary-cold-129","atlas-evolution-127","kanso-evolution-126"])
assert not any(".artifacts" in Path(p).parts for p in paths)
inventory=[{"path":p,"bytes":(R/p).stat().st_size} for p in sorted(paths)]
report={"recordedAt":datetime.now(timezone.utc).isoformat(),"scope":"Completed118/123 original frozen reviews, operated125 shipping material capability,128 publication and final124 receipts. Other builder/reviewer and unrelated workspace edits excluded.","files":inventory,"fileCount":len(inventory),"bytes":sum(x["bytes"] for x in inventory)}
(E/"release128-files.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"fileCount":len(inventory),"bytes":report["bytes"],"largest":sorted(inventory,key=lambda x:x["bytes"],reverse=True)[:8]},ensure_ascii=False,indent=2),flush=True)
if "--stage" in sys.argv:
    assert not subprocess.check_output(["git","diff","--cached","--name-only","-z"],cwd=R),"Inspect existing staged changes first."
    paths.add("evidence/v08/release-checks/integration-128/release128-files.json")
    r=subprocess.run(["git","add","--pathspec-from-file=-","--pathspec-file-nul"],cwd=R,input=b"\0".join(p.encode() for p in sorted(paths))+b"\0",capture_output=True)
    (E/"release128-stage.log").write_bytes(r.stdout+r.stderr);assert r.returncode==0,r.stderr.decode()
    actual={p.decode() for p in subprocess.check_output(["git","diff","--cached","--name-only","-z"],cwd=R).split(b"\0") if p}
    assert actual<=paths,sorted(actual-paths)
    check=subprocess.run(["git","diff","--cached","--check"],cwd=R,capture_output=True,text=True)
    (E/"release128-diff-check.log").write_text(check.stdout+check.stderr)
    active=["README.md","README.zh-TW.md","docs/reviews/v08/README.md","docs/cases/index.html","docs/cases/product-data.js","docs/compare/index.html","skills/productive-ui/scripts/design-catalog.py","skills/productive-ui/references/brand-production.md","docs/reviews/v08/skill-evolution-125"]
    sc=subprocess.run(["git","diff","--cached","--check","--",*active],cwd=R,capture_output=True,text=True)
    (E/"release128-source-diff-check.log").write_text(sc.stdout+sc.stderr);assert sc.returncode==0,sc.stdout+sc.stderr
    stat=subprocess.run(["git","diff","--cached","--stat"],cwd=R,capture_output=True,text=True)
    (E/"release128-stat.log").write_text(stat.stdout)
    print("RELEASE128_STAGED",len(actual),"SOURCE_CHECK",sc.returncode,"RAW_ARCHIVE_WHITESPACE",check.returncode,flush=True)
    print(stat.stdout.splitlines()[-1],flush=True)
