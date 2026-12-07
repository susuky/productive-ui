from pathlib import Path
from datetime import datetime,timezone
import json,shutil,difflib,subprocess,sys,time,ast
repo=Path("/home/nvidia/ping/productive-ui")
D=repo/"docs/reviews/v08/skill-evolution-125"
E=repo/"evidence/v08/skill-evolution-125"
candidate=E/"candidate"
files=["scripts/design-catalog.py","references/brand-production.md"]
for rel in files:
    assert (repo/"skills/productive-ui"/rel).read_bytes()==(E/"preimages"/rel).read_bytes(),rel
ast.parse((candidate/files[0]).read_text())
receipt={"recordedAt":datetime.now(timezone.utc).isoformat(),"files":[],"rootVisualInspection":{"originalImages":2,"renderedDesktop":"material-1440x960.jpg","renderedPhone":"material-390x844.jpg","decision":"Coffee-bean macro carries the material; the espresso photograph remains contextual with its original packaging and visible attribution."},"earlierFailuresRetained":True}
patches=[]
for rel in files:
    target=repo/"skills/productive-ui"/rel
    before=target.read_text();after=(candidate/rel).read_text()
    patches.extend(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile="a/skills/productive-ui/"+rel,tofile="b/skills/productive-ui/"+rel))
    target.write_text(after)
    assert target.read_bytes()==(candidate/rel).read_bytes()
    receipt["files"].append({"path":"skills/productive-ui/"+rel,"preimage":"evidence/v08/skill-evolution-125/preimages/"+rel,"candidate":"evidence/v08/skill-evolution-125/candidate/"+rel,"exactCandidateIntegrated":True})
(D/"shipping.patch").write_text("".join(patches))
(E/"integration.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
start=time.monotonic()
check=subprocess.run([sys.executable,"scripts/check.py"],cwd=repo,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
(E/"shipping-check.log").write_text(check.stdout)
receipt["check"]={"argv":[sys.executable,"scripts/check.py"],"exitCode":check.returncode,"elapsedSeconds":time.monotonic()-start,"log":"evidence/v08/skill-evolution-125/shipping-check.log"}
receipt["finishedAt"]=datetime.now(timezone.utc).isoformat()
(E/"integration.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(receipt,ensure_ascii=False,indent=2))
raise SystemExit(check.returncode)
