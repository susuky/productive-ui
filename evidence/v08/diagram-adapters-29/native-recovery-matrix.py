from pathlib import Path
import json,subprocess
p=Path('evidence/v08/diagram-adapters-29');v=json.loads((p/'original-inputs.json').read_text())
old=(p/'reading-day.puml').read_text();prefix=old[:old.index('note "')]
(p/'reading-day-multiline.puml').write_text(prefix+'note as notes\n'+v['long']+'end note\nnote as spaces\n'+v['spaces']+'end note\n@enduml\n')
(p/'reading-day-complete.mmd').write_text((p/'reading-day.mmd').read_text()+'spaces["'+v['spaces']+'"]\n')
# Carry native compiler diagnostics into structured results.
f=Path('skills/productive-ui/scripts/read-diagram.py');s=f.read_text()
old='diagnostics.append({"code": "plantuml-" + page["native_status"], "page": page["index"],\n                                    "message": native_page.findtext("diagnostic", "")})'
new=old+'\n                for error in native_page.findall("error"):\n                    diagnostics.append({"code": "plantuml-syntax-error", "page": page["index"], "source_line": error.get("source_line"), "message": error.findtext("message", ""), "source_line_text": error.findtext("source_line_text", "")})'
s=s.replace(old,new);f.write_text(s)
r=subprocess.run(['node',str(p/'drawio-local-native-consumer.mjs')],capture_output=True,text=True);(p/'drawio-local-native-consumer.log').write_text(r.stdout+r.stderr);print(r.stdout+r.stderr,flush=True)
cmd=['python3','skills/productive-ui/scripts/read-diagram.py',str(p/'reading-day-multiline.puml'),'--review','--module-root','.artifacts/diagram-adapters-29/tools','--plantuml-jar','.artifacts/diagram-adapters-29/tools/plantuml-1.2026.10.jar','--render-dir',str(p/'plantuml-multiline'),'--screenshot',str(p/'plantuml-multiline.png'),'--output',str(p/'plantuml-multiline.json')]
r=subprocess.run(cmd,capture_output=True,text=True);(p/'plantuml-multiline-run.json').write_text(json.dumps(dict(command=cmd,exit_code=r.returncode,stdout=r.stdout,stderr=r.stderr),indent=2));print('Plant exit',r.returncode,r.stderr,flush=True)
if (p/'plantuml-multiline.json').exists():
 d=json.loads((p/'plantuml-multiline.json').read_text());print(json.dumps({k:d.get(k) for k in ['status','diagnostics','runtime','review']},ensure_ascii=False,indent=2),flush=True)
