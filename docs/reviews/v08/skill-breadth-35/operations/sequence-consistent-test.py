seq=evidence/"sequence"
records=[]
for fmt in ["mmd","puml"]:
 for name in ["original","refined"]:
  output=seq/("final-"+name+"-"+fmt)
  args=[sys.executable,str(candidate/"scripts/read-diagram.py"),str(seq/(name+"."+fmt)),"--module-root",str(toolsdir),"--plantuml-jar",str(jar),"--review","--render-dir",str(output),"--output",str(output)+".json","--screenshot",str(output)+".png"]
  run=subprocess.run(args,capture_output=True,text=True,timeout=100)
  data=json.loads(Path(str(output)+".json").read_text())
  records.append({"case":name+"."+fmt,"exit":run.returncode,"status":data["status"],"review":data.get("review"),"stderr":run.stderr})
save_json(seq/"final-reader-runs.json",records)
comparisons=[]
def clean(value):
 if isinstance(value,dict):return {k:clean(v) for k,v in value.items() if k not in {"source_line","rendered_bounds","rendered_label_bounds","geometry_provenance"}}
 if isinstance(value,list):return [clean(v) for v in value]
 return value
def differences(a,b,prefix=""):
 if type(a)!=type(b):return [{"path":prefix,"before":a,"after":b}]
 if isinstance(a,dict):
  out=[]
  for key in sorted(set(a)|set(b)):
   if key not in a or key not in b:out.append({"path":prefix+"/"+key,"before":a.get(key),"after":b.get(key)})
   else:out.extend(differences(a[key],b[key],prefix+"/"+key))
  return out
 if isinstance(a,list):
  if len(a)!=len(b):return [{"path":prefix,"before_length":len(a),"after_length":len(b)}]
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in differences(x,y,prefix+"/"+str(i))]
 return [] if a==b else [{"path":prefix,"before":a,"after":b}]
# Explain the earlier nonmatched-consumer comparison instead of discarding its failure.
a=json.loads((seq/"candidate-original-puml.json").read_text())["pages"][0]["sequence"]
b=json.loads((seq/"candidate-refined-puml-v2.json").read_text())["pages"][0]["sequence"]
save_json(seq/"first-comparison-differences.json",differences(clean(a),clean(b)))
for fmt in ["mmd","puml"]:
 a=json.loads((seq/("final-original-"+fmt+".json")).read_text())
 b=json.loads((seq/("final-refined-"+fmt+".json")).read_text())
 sa,sb=a["pages"][0]["sequence"],b["pages"][0]["sequence"]
 changed=differences(clean(sa),clean(sb))
 comparisons.append({"format":fmt,"same_consumer":"Frozen candidate at this operation","participants":len(sa["participants"]),"events":len(sa["events"]),"differences_excluding_source_line_and_render_bounds":changed,"same_meaning":not changed,"complete_source_retained":a["source_text"]==(seq/("original."+fmt)).read_text() and b["source_text"]==(seq/("refined."+fmt)).read_text()})
save_json(seq/"final-semantic-before-after.json",comparisons)
print("same consumer",comparisons)
# Existing flow/class regression remains exercised in the candidate, with native diagnostics retained.
regression=[]
for name in ["reading-day-complete.mmd","reading-day-multiline.puml","plantuml-details.puml","malformed.mmd"]:
 target=evidence/"diagram-regression"/name.replace(".","-");target.parent.mkdir(exist_ok=True)
 run=subprocess.run([sys.executable,str(candidate/"scripts/read-diagram.py"),str(repo/"scripts/fixtures/diagram-adapters"/name),"--module-root",str(toolsdir),"--plantuml-jar",str(jar),"--review","--render-dir",str(target),"--output",str(target)+".json"],capture_output=True,text=True,timeout=100)
 result=json.loads(Path(str(target)+".json").read_text()) if Path(str(target)+".json").exists() else {}
 regression.append({"case":name,"exit":run.returncode,"status":result.get("status"),"diagnostics":result.get("diagnostics"),"stderr":run.stderr,"review":result.get("review")})
save_json(evidence/"diagram-regression/results.json",regression)
print("existing diagram regression",[(r["case"],r["exit"],r["status"]) for r in regression])
