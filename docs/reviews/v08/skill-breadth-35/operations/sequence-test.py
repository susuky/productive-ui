seq=evidence/"sequence"
seq.mkdir(exist_ok=True)
mermaid='''sequenceDiagram
    autonumber
    actor R as 讀者 — Élodie
    participant E as Edition desk
    participant P as 印刷機
    R->>E: Reserve 24 copies — café edition
    activate E
    Note over R,E: Keep the handwritten margin note<br/>繁體中文 / 日本語 / Élodie
    alt stock available
      loop one proof per paper
        E->>P: Print a colour proof
        P-->>E: Proof ready
      end
      E-->>R: Confirm Thursday 14:30
    else awaiting paper
      E-)P: Request paper delivery
      E-->>R: Keep the reservation
    end
    deactivate E
'''
plantuml='''@startuml
actor "讀者 — Élodie" as R
participant "Edition desk" as E
participant "印刷機" as P
autonumber
R -> E: Reserve 24 copies — café edition
activate E
note over R,E
Keep the handwritten margin note
繁體中文 / 日本語 / Élodie
end note
alt stock available
  loop one proof per paper
    E -> P: Print a colour proof
    P --> E: Proof ready
  end
  E --> R: Confirm Thursday 14:30
else awaiting paper
  E ->> P: Request paper delivery
  E --> R: Keep the reservation
end
deactivate E
@enduml
'''
(seq/"original.mmd").write_text(mermaid)
(seq/"original.puml").write_text(plantuml)
(seq/"refined.mmd").write_text('''---
config:
  theme: base
  look: classic
  themeVariables:
    fontFamily: Georgia
    primaryColor: "#f1eee5"
    primaryTextColor: "#173c35"
    primaryBorderColor: "#56786c"
    lineColor: "#56786c"
    actorBkg: "#173c35"
    actorTextColor: "#ffffff"
    noteBkgColor: "#f5ecd6"
  sequence:
    actorMargin: 60
    messageMargin: 40
    mirrorActors: false
---
'''+mermaid)
(seq/"refined.puml").write_text(plantuml.replace("@startuml","""@startuml
skinparam backgroundColor #FAF8F2
skinparam defaultFontName DejaVu Sans
skinparam defaultFontSize 15
skinparam sequence {
  ActorBackgroundColor #173C35
  ActorFontColor white
  ParticipantBackgroundColor #173C35
  ParticipantFontColor white
  ParticipantBorderColor #173C35
  ArrowColor #345C50
  LifeLineBorderColor #A5B4AA
  GroupBackgroundColor #F1EEE5
  GroupBorderColor #A5B4AA
  NoteBackgroundColor #F5ECD6
}
hide footbox"""))
runs=[]
for package,label,names in [(work/"original","baseline",["original"]),(candidate,"candidate",["original","refined"])]:
 for fmt in ["mmd","puml"]:
  for name in names:
   target=seq/(label+"-"+name+"-"+fmt)
   cmd=[sys.executable,str(package/"scripts/read-diagram.py"),str(seq/(name+"."+fmt)),"--module-root",str(toolsdir),"--plantuml-jar",str(jar),"--render-dir",str(target),"--output",str(target)+".json","--screenshot",str(target)+".png","--review"]
   start=time.monotonic();r=subprocess.run(cmd,cwd=repo,capture_output=True,text=True,timeout=150)
   record={"label":label,"file":name+"."+fmt,"exit":r.returncode,"elapsed_seconds":round(time.monotonic()-start,3),"stderr":r.stderr,"stdout":r.stdout}
   if Path(str(target)+".json").exists():
    result=json.loads(Path(str(target)+".json").read_text())
    record["status"]=result.get("status")
    record["diagnostics"]=result.get("diagnostics")
    record["pages"]=[{"native_type":p.get("native_type"),"events":len(p.get("sequence",{}).get("events",[])),"participants":len(p.get("sequence",{}).get("participants",[])),"review":p.get("review")} for p in result.get("pages",[])]
   runs.append(record);print("sequence",label,name,fmt,r.returncode,record.get("status"),r.stderr[-500:],flush=True)
save_json(seq/"runs-first.json",runs)
