checks=[]
for fmt in ["mmd","puml"]:
 original=json.loads((evidence/("sequence/candidate-original-"+fmt+".json")).read_text())
 refined=json.loads((evidence/("sequence/candidate-refined-"+fmt+("-v2" if fmt=="puml" else "")+".json")).read_text())
 a,b=original["pages"][0]["sequence"],refined["pages"][0]["sequence"]
 def meaning(value):
  if isinstance(value,dict):return {k:meaning(v) for k,v in value.items() if k not in {"source_line","rendered_bounds","rendered_label_bounds","geometry_provenance"}}
  if isinstance(value,list):return [meaning(v) for v in value]
  return value
 same=meaning(a)==meaning(b)
 literal=original["source_text"]==(evidence/("sequence/original."+fmt)).read_text()
 checks.append({"format":fmt,"original_participants":len(a["participants"]),"original_events":len(a["events"]),"same_sequence_after_style_change":same,"complete_original_source_retained":literal})
save_json(evidence/"sequence/semantic-before-after.json",checks)
print("Sequence meaning",checks)
# Re-run the reviewed quadrant with its explicit unmeasured point/label coverage.
q=evidence/"diagram-models";r=subprocess.run([sys.executable,str(candidate/"scripts/read-diagram.py"),str(q/"quadrant.mmd"),"--module-root",str(toolsdir),"--review","--render-dir",str(q/"candidate-quadrant-final"),"--output",str(q/"candidate-quadrant-final.json")],capture_output=True,text=True)
save_json(q/"quadrant-final-run.json",{"exit":r.returncode,"stderr":r.stderr,"result":json.loads((q/"candidate-quadrant-final.json").read_text())["review"]})
print("Quadrant explicit coverage",r.returncode)
# Exercise the native delivery exporter using the corrected CJK renderer output.
r=subprocess.run(["node",str(candidate/"scripts/export-diagram.mjs"),str(evidence/"sequence/candidate-refined-puml-v2.json"),"--out",str(evidence/"sequence/editorial-delivery"),"--title","From reservation to the print run","--caption","An accepted proof confirms the Thursday run; a paper delay preserves the same reservation.","--audience","For printroom coordinators reviewing a single reservation.","--width","1000","--module-root",str(repo)],capture_output=True,text=True,timeout=90)
(evidence/"sequence/editorial-delivery-run.log").write_text(r.stdout+"\nSTDERR\n"+r.stderr)
print("Editorial exporter",r.returncode,r.stderr[-500:])
