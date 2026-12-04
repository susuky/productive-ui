"""Evaluate completed cold-context queue candidates with the unchanged task gates."""
from pathlib import Path
import argparse,json,subprocess,datetime
ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument("ids",nargs="*")
parser.add_argument("--batch",default="docs/arena/v08/batch.json")
args=parser.parse_args()
batch_path=ROOT/args.batch
record_dir=batch_path.parent
batch=json.loads(batch_path.read_text())
for run in batch["runs"]:
    if args.ids and run["id"] not in args.ids:
        continue
    work=Path(run["workdir"])
    done=work/"run.json"
    if not done.exists():
        continue
    meta=json.loads(done.read_text())
    if meta.get("status") not in ("completed","dependency-unavailable"):
        continue
    run["generation"]=meta.get("generation",{})
    run["status"]=meta["status"]
    record=record_dir/(run["id"]+"-generation.json")
    record.write_text(json.dumps(meta,ensure_ascii=False,indent=2)+"\n")
    if meta["status"]=="dependency-unavailable":
        run["dependency"]=meta.get("dependency")
        continue
    report=ROOT/"docs/arena/runs"/(run["id"]+".json")
    if run.get("evaluatedAt") and report.exists():
        continue
    meta.update({"arm":run["arm"],"repetition":run["repetition"],"skillRevision":run.get("skillRevision"),"fixtureRevision":"1796f28:arena/tasks/queue","kind":"agent-evaluation","model":run["model"],"budget":run["budget"]})
    record.write_text(json.dumps(meta,ensure_ascii=False,indent=2)+"\n")
    command=["node","scripts/arena-evaluate-v08.mjs","--candidate",str(work),"--id",run["id"],"--arm",run["arm"],"--metadata",str(record),"--publish","--publish-source"]
    result=subprocess.run(command,cwd=ROOT,capture_output=True,text=True,timeout=180)
    (record_dir/(run["id"]+"-evaluation.txt")).write_text(result.stdout+result.stderr)
    if report.exists():
        evaluated=json.loads(report.read_text())
        run["summary"]=evaluated["summary"]
        run["screenshots"]=evaluated.get("screenshots",{})
        run["source"]=evaluated.get("source")
        run["evaluatedAt"]=datetime.datetime.now(datetime.timezone.utc).isoformat()
        print(json.dumps({"id":run["id"],**run["summary"]}),flush=True)
    else:
        run["evaluationError"]=result.stderr[-1000:]
        print(run["id"],"evaluation incomplete",flush=True)
    batch_path.write_text(json.dumps(batch,ensure_ascii=False,indent=2)+"\n")
batch_path.write_text(json.dumps(batch,ensure_ascii=False,indent=2)+"\n")
