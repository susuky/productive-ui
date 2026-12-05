from pathlib import Path
import json,shutil,subprocess
p=Path('evidence/v08/diagram-adapters-29');fixtures=Path('scripts/fixtures/diagram-adapters');original=json.loads((p/'original-inputs.json').read_text())
observations=[]
for name in ['reading-day','reading-day-bad']:
 scene=json.loads((p/(name+'.excalidraw')).read_text());element=next(e for e in scene['elements'] if e['id']=='spaces')
 observations.append(dict(source=name+'.excalidraw',authored=original['spaces'],converter_text=element['text'],converter_originalText=element['originalText']))
 element['text']=original['spaces'];element['originalText']=original['spaces']
 target=p/(name+'-literal.excalidraw');target.write_text(json.dumps(scene,ensure_ascii=False,indent=2)+'\n')
 shutil.copyfile(target,fixtures/(name+'.excalidraw'))
(p/'excalidraw-converter-whitespace-observation.json').write_text(json.dumps(observations,ensure_ascii=False,indent=2))
details='@startuml\nclass "報名 / RSVP" as request <<Coordinator>> {\n+姓名: String\n}\nclass "入口桌 / Desk" as desk\nrequest "1" --> "0..*" desk : 核對 / handoff\n@enduml\n'
(p/'plantuml-details.puml').write_text(details);(fixtures/'plantuml-details.puml').write_text(details)
reader=Path('skills/productive-ui/scripts/read-diagram.py');s=reader.read_text();s=s.replace('record["body_lines"] = [line.text or "" for line in item.findall("body/line")]','record["body_lines"] = [line.text or "" for line in item.findall("body/line")]\n                if item.find("stereotype") is not None:\n                    record["stereotype"] = item.findtext("stereotype")');reader.write_text(s)
test=Path('scripts/read-diagram.test.py');shutil.copyfile(test,p/'tests-before-literal-fields.py');s=test.read_text()
s=s.replace('self.assertEqual(result["native_document"], data)','self.assertEqual(result["native_document"], data)\n        original = json.loads((FIXTURES / "original-inputs.json").read_text())\n        spaces = next(e for e in data["elements"] if e["id"] == "spaces")\n        self.assertEqual(spaces["text"], original["spaces"])\n        self.assertEqual(spaces["originalText"], original["spaces"])')
s=s.replace('self.assertEqual(len(page["groups"]), 2)','self.assertEqual(len(page["groups"]), 2)\n            original = json.loads((FIXTURES / "original-inputs.json").read_text())\n            self.assertIn(original["long"], result["source_text"])\n            self.assertIn(original["spaces"], result["source_text"])')
needle='        def test_plantuml_unsupported_sequence_retains_native_render(self):'
method='''        def test_plantuml_stereotype_and_multiplicity_remain_native_fields(self):
            code, result = self.consume("plantuml-details.puml", "plantuml-details")
            self.assertEqual(code, 0, result["diagnostics"])
            page = result["pages"][0]
            request = next(n for n in page["nodes"] if n["source_id"] == "request")
            self.assertIn("Coordinator", request["stereotype"])
            edge = page["edges"][0]
            self.assertEqual((edge["source_quantifier"], edge["target_quantifier"]), ("1", "0..*"))
            self.assertEqual((edge["source"], edge["target"]), ("request", "desk"))

'''
s=s.replace(needle,method+needle);test.write_text(s)
cmd=['python3','scripts/read-diagram.test.py','--native','--module-root','.artifacts/diagram-adapters-29/tools','--plantuml-jar','.artifacts/diagram-adapters-29/tools/plantuml-1.2026.10.jar','--native-output',str(p/'native-tests-final'),'-v']
with (p/'native-tests-final.log').open('w') as log:
 process=subprocess.Popen(cmd,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
 for line in process.stdout:log.write(line);log.flush();print(line,end='',flush=True)
 code=process.wait()
(p/'native-tests-final-run.json').write_text(json.dumps(dict(command=cmd,exit_code=code),indent=2));print('NATIVE TEST EXIT',code,flush=True)
for stem in ['reading-day-literal','reading-day-bad-literal']:
 out=stem+'-review'
 cmd=['python3','skills/productive-ui/scripts/read-diagram.py',str(p/(stem+'.excalidraw')),'--review','--module-root','.artifacts/diagram-adapters-29/tools','--render-dir',str(p/out),'--screenshot',str(p/(out+'.png')),'--output',str(p/(out+'.json'))]
 r=subprocess.run(cmd,capture_output=True,text=True);(p/(out+'-run.json')).write_text(json.dumps(dict(command=cmd,exit_code=r.returncode,stdout=r.stdout,stderr=r.stderr),indent=2));d=json.loads((p/(out+'.json')).read_text());print(stem,r.returncode,d['status'],d['diagnostics'],flush=True)
