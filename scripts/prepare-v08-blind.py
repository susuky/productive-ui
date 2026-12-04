from pathlib import Path
import argparse,json,random,shutil
parser=argparse.ArgumentParser();parser.add_argument("repetition",type=int);parser.add_argument("--feedback",action="store_true");parser.add_argument("--task-facts",action="store_true");args=parser.parse_args()
root=Path(__file__).resolve().parents[1]
batch=json.loads((root/"docs/arena/v08/batch.json").read_text())
runs=[r for r in batch["runs"] if r["repetition"]==args.repetition and r["arm"]!="stitch-skills"]
assert len(runs)==10
if args.feedback:
    feedback=json.loads((root/"docs/arena/v08/feedback/visual-direction/batch.json").read_text())
    replacement=next(r for r in feedback["runs"] if r["repetition"]==args.repetition)
    runs=[replacement if r["arm"]=="productive-ui" else r for r in runs]
if args.task_facts:
    assert args.feedback and args.repetition==3,"The registered task-facts panel extends final-r3 only"
    task_facts=json.loads((root/"docs/arena/v08/feedback/task-recognition/batch.json").read_text())
    assert len(task_facts["runs"])==1
    runs.append(task_facts["runs"][0])
label_name=("task-facts-r" if args.task_facts else "final-r" if args.feedback else "r")+str(args.repetition)
random.Random(20261204+args.repetition).shuffle(runs)
out=root/"docs/reviews/v08/blind-queue"/label_name
private=root/".artifacts/v08/blind-queue"
out.mkdir(parents=True,exist_ok=True);private.mkdir(parents=True,exist_ok=True)
mapping=[];inputs=[]
for index,run in enumerate(runs):
    label=chr(65+index);candidate=root/"docs/arena/candidates"/run["id"]
    assert (candidate/"index.html").exists(),run["id"]+" not completed"
    target=out/label;target.mkdir(exist_ok=True)
    for source in candidate.rglob("*"):
        if source.is_file() and source.suffix.lower() in {".html",".css",".js",".mjs",".svg",".png",".jpg",".jpeg",".webp",".woff",".woff2"}:
            destination=target/source.relative_to(candidate)
            destination.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(source,destination)
    images={}
    for state,suffix in [("entry","-entry"),("selected","")]:
        for viewport in ["desktop","mobile"]:
            src=root/"docs/arena/images"/(run["id"]+suffix+"-"+viewport+".png")
            assert src.exists(),str(src)
            name=state+"-"+viewport+".png";shutil.copy2(src,target/name)
            images[state+"-"+viewport]=label+"/"+name
    inputs.append({"label":label,"application":label+"/index.html","images":images})
    mapping.append({"label":label,"id":run["id"],"arm":run["arm"],"repetition":run["repetition"]})
shutil.copy2(root/"arena/tasks/queue/TASK.md",out/"TASK.md")
(out/"inputs.json").write_text(json.dumps({"task":"TASK.md","repetition":args.repetition,"cohort":"registered third panel plus one task-recognition feedback output" if args.task_facts else "post-feedback matched validation" if args.feedback else "original frozen cohort","candidates":inputs},indent=2)+"\n")
(private/(label_name+"-identities.json")).write_text(json.dumps(mapping,indent=2)+"\n")
print(json.dumps({"candidates":len(inputs),"directory":str(out),"identities":str(private/(label_name+"-identities.json"))}))
