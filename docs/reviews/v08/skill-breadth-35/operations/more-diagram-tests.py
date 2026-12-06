more=evidence/"diagram-models"
more.mkdir(exist_ok=True)
inputs={
"er.mmd":'''erDiagram
    READER ||--o{ RESERVATION : makes
    EDITION ||--o{ RESERVATION : contains
    READER {
      string reader_id PK "Original reader ID"
      string name "Élodie / 讀者"
    }
    RESERVATION {
      string id PK
      string reader_id FK
      int copies "24 copies"
    }
    EDITION {
      string edition_id PK
      string title
    }
''',
"state.mmd":'''stateDiagram-v2
    [*] --> Draft
    state "印刷準備" as Production {
      [*] --> Proof
      Proof --> Ready: approved
      Ready --> [*]
    }
    Draft --> Production: submit 24 copies
    Production --> Complete: Thursday 14:30
    Complete --> [*]
    note right of Draft
      Keep Élodie's margin note
      繁體中文 / 日本語
    end note
''',
"quadrant.mmd":'''quadrantChart
    title Printroom priorities
    x-axis Low effort --> High effort
    y-axis Low value --> High value
    quadrant-1 Plan carefully
    quadrant-2 Do next
    quadrant-3 Keep optional
    quadrant-4 Reconsider
    Save reading position: [0.2, 0.9]
    New print format: [0.8, 0.7]
    Recolour icons: [0.3, 0.2]
    Rewrite entire app: [0.95, 0.15]
'''}
runs=[]
for name,source in inputs.items():
 (more/name).write_text(source)
 for label,package in [("baseline",work/"original"),("candidate",candidate)]:
  output=more/(label+"-"+name.split(".")[0])
  args=[sys.executable,str(package/"scripts/read-diagram.py"),str(more/name),"--module-root",str(toolsdir),"--render-dir",str(output),"--output",str(output)+".json","--screenshot",str(output)+".png","--review"]
  r=subprocess.run(args,capture_output=True,text=True,timeout=90)
  d=json.loads(Path(str(output)+".json").read_text()) if Path(str(output)+".json").exists() else {}
  record={"case":name,"label":label,"exit":r.returncode,"status":d.get("status"),"stderr":r.stderr,"diagnostics":d.get("diagnostics"),"review":d.get("review"),"pages":[{"type":p.get("native_type"),"nodes":len(p.get("nodes",[])),"edges":len(p.get("edges",[])),"groups":len(p.get("groups",[])),"keys":list(p)} for p in d.get("pages",[])]}
  runs.append(record);print("model",name,label,r.returncode,d.get("status"),r.stderr[-300:],flush=True)
save_json(more/"runs-first.json",runs)
