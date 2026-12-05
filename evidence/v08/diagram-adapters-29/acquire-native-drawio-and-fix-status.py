from pathlib import Path
import urllib.request,json
p=Path('.artifacts/diagram-adapters-29/tools/drawio-32.8.0');p.mkdir(parents=True,exist_ok=True)
records=[]
for name,remote in [('viewer-static.min.js','src/main/webapp/js/viewer-static.min.js'),('Graph.js','src/main/webapp/js/grapheditor/Graph.js'),('GraphViewer.js','src/main/webapp/js/diagramly/GraphViewer.js'),('VERSION','VERSION')]:
 u='https://raw.githubusercontent.com/jgraph/drawio/v32.8.0/'+remote
 try:
  with urllib.request.urlopen(u,timeout=30) as r:raw=r.read()
  (p/name).write_bytes(raw);records.append(dict(url=u,path=str(p/name),bytes=len(raw),status='downloaded'))
 except Exception as e:records.append(dict(url=u,error=str(e)))
Path('evidence/v08/diagram-adapters-29/drawio-local-native-acquisition.json').write_text(json.dumps(records,indent=2))
print(json.dumps(records,indent=2))
for name,needle in [('Graph.js','Graph.prototype.getSvg ='),('GraphViewer.js','function GraphViewer')]:
 if (p/name).exists():
  s=(p/name).read_text();i=s.find(needle);print(name,s[i:i+7000])
# Repair concrete output-state defects from the first matrix.
f=Path('skills/productive-ui/scripts/read-diagram.py');s=f.read_text()
s=s.replace('result["runtime"] = native.get("runtime", {})','result.setdefault("runtime", {}).update(native.get("runtime", {}))')
s=s.replace('def review_page(page):\n    findings = []','def review_page(page):\n    if page.get("native_status", page.get("semantic_status", "complete")) != "complete":\n        return {"status": "unavailable", "findings": None, "coverage": {"status": "unavailable", "reason": "Native semantic model was rejected or is unsupported; no geometry verdict is issued."}}\n    findings = []')
s=s.replace('return {"status": "findings" if findings else "partial" if unmeasured else "no-findings-in-measured-checks",','coverage["status"] = "partial" if unmeasured else "measured"\n    return {"status": "findings" if findings else "partial" if unmeasured else "no-findings-in-measured-checks",')
s=s.replace('any(r["status"] == "partial" for r in result["review"].values())','any(r["coverage"].get("status") == "partial" for r in result["review"].values())')
f.write_text(s)
f=Path('skills/productive-ui/scripts/read-diagram-native.mjs');s=f.read_text().replace("if (model) {\n      model.native_svg","if (model) {\n      model.semantic_status = output.status;\n      model.native_svg")
s=s.replace("record.rendered_label_bounds = combine([...g.querySelectorAll", "record.rendered_label_bounds = combine([...g.querySelectorAll")
needle="record.rendered_label_bounds = combine([...g.querySelectorAll('foreignObject, text')].filter(el => drawio ? el.closest('[data-cell-id]') === g : el.closest('g.entity, g.cluster') === g));"
s=s.replace(needle,needle+"\n          if (!record.rendered_bounds && drawio && record.style && Object.hasOwn(record.style, 'text')) record.rendered_bounds = record.rendered_label_bounds;")
f.write_text(s)
f=Path('skills/productive-ui/scripts/ReadPlantuml.java');s=f.read_text().replace('text(page,"diagnostic",error.getWarningOrError());failed=2;','text(page,"diagnostic",error.getWarningOrError());\n        for(ErrorUml detail:error.getErrorsUml()){\n          Element problem=child(page,"error");attr(problem,"source_line",detail.getPosition()+1);\n          text(problem,"message",detail.getError());if(detail.getLine()!=null)text(problem,"source_line_text",detail.getLine().getString());\n        }\n        failed=2;');f.write_text(s)
