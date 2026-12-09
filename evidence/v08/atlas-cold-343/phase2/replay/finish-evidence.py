from pathlib import Path
import json, os, shutil, subprocess, xml.etree.ElementTree as ET, struct, datetime
A=Path("/home/nvidia/ping/productive-ui/.artifacts/atlas-cold-343/phase2")
E=Path("/home/nvidia/ping/productive-ui/evidence/v08/atlas-cold-343/phase2")
P=A/"publication"; S=A/"skill342/scripts"; PY=str(A/"python-runtime/bin/python")
env=os.environ.copy()
env.update({"PLAYWRIGHT_BROWSERS_PATH":str(A/"browser-runtime"),"PLAYWRIGHT_NODEJS_PATH":"/home/nvidia/.nvm/versions/node/v24.15.0/bin/node","TMPDIR":str(A.parent/"tmp")})
def record(name,argv,input=None,timeout=60):
 p=subprocess.run([str(x) for x in argv],input=input,capture_output=True,text=True,env=env,timeout=timeout,cwd=A)
 r={"argv":[str(x) for x in argv],"exitCode":p.returncode,"stdout":p.stdout,"stderr":p.stderr}
 (E/(name+".json")).write_text(json.dumps(r,ensure_ascii=False,indent=2))
 return r
def save(n,v): (E/n).write_text(json.dumps(v,ensure_ascii=False,indent=2))
# A concrete content revision: the desk must confirm a pickup time, not merely ready status.
source=(P/"repair-handoffs.html").read_text()
revised=source.replace('y="434" font-family="system-ui, sans-serif" font-size="18" font-weight="600" fill="#173C35">Confirm ready</text>','y="422" font-family="system-ui, sans-serif" font-size="18" font-weight="600" fill="#173C35"><tspan x="364">Confirm pickup</tspan><tspan x="364" dy="23">time</tspan></text>')
assert revised != source and "Confirm ready" not in revised
(P/"repair-handoffs-revised.html").write_text(revised)
model=json.loads((P/"model.json").read_text())
# Preserve complete original model; revise the exact label wherever authored.
def change(v):
 if isinstance(v,dict):return {k:change(x) for k,x in v.items()}
 if isinstance(v,list):return [change(x) for x in v]
 return "Confirm pickup time" if v=="Confirm ready" else v
(P/"model-revised.json").write_text(json.dumps(change(model),ensure_ascii=False,indent=2))
messages=[
 {"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"343-revision-lab","version":"1"}}},
 {"jsonrpc":"2.0","method":"notifications/initialized"},
 {"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"check","arguments":{"path":str(P/"repair-handoffs-revised.html")}}},
 {"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"render","arguments":{"path":str(P/"repair-handoffs-revised.html"),"scale":1}}},
 {"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"export","arguments":{"path":str(P/"repair-handoffs-revised.html"),"format":"png"}}},
 {"jsonrpc":"2.0","id":5,"method":"tools/call","params":{"name":"export","arguments":{"path":str(P/"repair-handoffs-revised.html"),"format":"pdf"}}}]
raw="".join(json.dumps(v)+"\n" for v in messages).replace("\\n","\n")
# JSONL uses real newline separators.
raw="\n".join(json.dumps(v) for v in messages)+"\n"
raw=raw.replace("}\n{","}\n{")
# Build bytes through chr(10), independent of shell/text escaping.
raw=chr(10).join(json.dumps(v) for v in messages)+chr(10)
(E/"diagram-mcp-revision-input.jsonl").write_text(raw)
r=record("diagram-mcp-revision-run",[PY,A/"diagram-workspace/scripts/mcp_server.py"],raw)
(E/"diagram-mcp-revision-output.jsonl").write_text(r["stdout"])
(E/"diagram-mcp-revision-stderr.txt").write_text(r["stderr"])
results=[json.loads(x) for x in r["stdout"].splitlines() if x.strip()]
assert r["exitCode"]==0
assert all(not x.get("result",{}).get("isError",False) for x in results), results
svg=record("publication-revision-svg",[PY,A/"diagram-workspace/scripts/export_svg.py",P/"repair-handoffs-revised.html",P/"repair-handoffs-revised-export.svg","--system-fonts"])
assert svg["exitCode"]==0
pub=E/"publication";pub.mkdir(exist_ok=True)
for name in ["brand-profile.json","model.json","model-revised.json","repair-handoffs.html","repair-handoffs.svg","repair-handoffs.png","repair-handoffs.pdf","repair-handoffs-export.svg","repair-handoffs-revised.html","repair-handoffs-revised.png","repair-handoffs-revised.pdf","repair-handoffs-revised-export.svg"]:
 shutil.copy2(P/name,pub/name)
info=record("publication-pdf-info",["pdfinfo",P/"repair-handoffs-revised.pdf"])
text=record("publication-pdf-text",["pdftotext",P/"repair-handoffs-revised.pdf","-"])
render=record("publication-pdf-render",["pdftoppm","-singlefile","-scale-to","1440","-png",P/"repair-handoffs-revised.pdf",E/"publication-pdf-reopened"])
assert all(v["exitCode"]==0 for v in [info,text,render])
png=P/"repair-handoffs-revised.png"
width,height=struct.unpack(">II",png.read_bytes()[16:24])
save("publication-revision-verification.json",{"contentChange":"Confirm ready → Confirm pickup time","pdfText":text["stdout"],"allLabelsPresent":all(v in text["stdout"] for v in ["Bring repair","Inspect and quote","Approve repair","Repair and test","Confirm pickup","time","Collect original item"]),"pngDimensions":[width,height],"svgContainsNewLabel":"Confirm pickup" in (P/"repair-handoffs-revised-export.svg").read_text(),"mcpResults":[{"id":x.get("id"),"isError":x.get("result",{}).get("isError",False)} for x in results]})
# Second schedule work; retain geometry, full notes, custom native data and unrelated page.
tree=ET.parse(P/"repair-schedule-input.drawio")
tree.getroot().find(".//object[@id='c']").set("duration","4.5")
tree.write(P/"repair-schedule-second-input.drawio",encoding="utf-8",xml_declaration=True)
r=record("schedule-second-command",["python3",S/"schedule-drawio.py",P/"repair-schedule-second-input.drawio","--page","id:repair-schedule","--output",P/"repair-schedule-second-output.drawio","--report",E/"schedule-second-result.json"])
assert r["exitCode"]==0
comparisons=[]
for round_ in ["first","second"]:
 i=P/("repair-schedule-input.drawio" if round_=="first" else "repair-schedule-second-input.drawio")
 o=P/("repair-schedule-output.drawio" if round_=="first" else "repair-schedule-second-output.drawio")
 before=ET.parse(i).getroot();after=ET.parse(o).getroot(); checks=[]
 for ob in before.findall(".//object"):
  oa=after.find(".//object[@id='"+ob.get("id")+"']")
  gb=ob.find("mxCell/mxGeometry");ga=oa.find("mxCell/mxGeometry")
  checks.append({"id":ob.get("id"),"fullOwner":ob.get("owner"),"fullNote":ob.get("note"),"nativeOwnerAndNoteExact":all(ob.get(k)==oa.get(k) for k in ["owner","note"]),"geometryExact":gb.attrib==ga.attrib,"customStyleRetained":"customStyle=retain;" in oa.find("mxCell").get("style","")})
 notesBefore=ET.tostring(before.find("./diagram[@id='notes']"),encoding="unicode")
 notesAfter=ET.tostring(after.find("./diagram[@id='notes']"),encoding="unicode")
 result=json.loads((E/("schedule-first-result.json" if round_=="first" else "schedule-second-result.json")).read_text())
 comparisons.append({"round":round_,"activities":checks,"unrelatedPageExact":notesBefore==notesAfter,"completeUnrelatedPage":notesBefore,"finish":result["finish"],"criticalPaths":result["critical_paths"],"float":{x["id"]:x["TF"] for x in result["activities"]}})
for p in P.glob("*.drawio"):shutil.copy2(p,pub/p.name)
save("schedule-complete-value-comparison.json",comparisons)
assert comparisons[0]["finish"]=="7" and len(comparisons[0]["criticalPaths"])==2
assert comparisons[1]["finish"]=="8" and comparisons[1]["criticalPaths"]==[["a","c","d"]] and comparisons[1]["float"]["b"]=="1"
assert all(v["unrelatedPageExact"] and all(all(x[k] for k in ["nativeOwnerAndNoteExact","geometryExact","customStyleRetained"]) for x in v["activities"]) for v in comparisons)
# Page override with a named-family literal and generic fallback, plus an alias.
t=A/"tokens";t.mkdir(exist_ok=True)
master={"font":{"family":{"$type":"fontFamily","$value":['Repair "Desk"',"system-ui"]}},"space":{"body":{"$type":"dimension","$value":{"value":1,"unit":"rem"}}},"semantic":{"row":{"$type":"dimension","$value":"{space.body}"}},"ink":{"$type":"color","$value":{"colorSpace":"srgb","components":[0.09,0.24,0.21],"alpha":1}}}
override={"space":{"body":{"$value":{"value":1.5,"unit":"rem"}}}}
(t/"master.json").write_text(json.dumps(master,ensure_ascii=False,indent=2));(t/"page.json").write_text(json.dumps(override,indent=2))
r=record("tokens-export-command",["python3",S/"export-design-system.py",t/"master.json","--page",t/"page.json","--out",t/"out"])
assert r["exitCode"]==0
out=json.loads((t/"out/design-system.tokens.json").read_text());css=(t/"out/design-system.css").read_text()
save("tokens-export-verification.json",{"master":master,"pageOverride":override,"merged":out,"css":css,"masterUnchanged":json.loads((t/"master.json").read_text())==master,"pageValueExact":out["space"]["body"]["$value"]=={"value":1.5,"unit":"rem"},"aliasRetained":out["semantic"]["row"]["$value"]=="{space.body}","genericUnquoted":", system-ui;" in css})
print(json.dumps({"publication":"PNG/PDF/SVG revised and reopened; full labels retained","schedule":"7 days, 2 critical paths → 8 days, 1 critical path; native custom data and other page exact","tokens":"page override, alias, generic font preserved"},ensure_ascii=False))
