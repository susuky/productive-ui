from pathlib import Path
import json,xml.etree.ElementTree as E,subprocess
p=Path('evidence/v08/diagram-adapters-29');v=json.loads((p/'original-inputs.json').read_text())
root=E.Element('mxfile',host='app.diagrams.net',version='29');page=E.SubElement(root,'diagram',id='reading-day',name=v['title']);model=E.SubElement(page,'mxGraphModel',pageWidth='1200',pageHeight='1100');cells=E.SubElement(model,'root');E.SubElement(cells,'mxCell',id='0');E.SubElement(cells,'mxCell',id='1',parent='0')
def cell(id,label,parent,x,y,w,h,style='rounded=1;whiteSpace=wrap;html=0;fillColor=#f3f5f1;strokeColor=#4f695e;fontFamily=Arial;fontSize=18;',group=False,wrapper=False):
 target=E.SubElement(cells,'object',id=id,label=label,owner='Léa Martin  ') if wrapper else cells
 c=E.SubElement(target,'mxCell',**({'id':id,'value':label} if not wrapper else {}),parent=parent,vertex='1',style=style)
 E.SubElement(c,'mxGeometry',x=str(x),y=str(y),width=str(w),height=str(h),**{'as':'geometry'})
 return c
gs='swimlane;html=0;startSize=36;fillColor=#ffffff;strokeColor=#7a8e81;fontFamily=Arial;fontSize=18;'
cell('team',v['group'],'1',20,20,960,540,gs)
cell('station',v['title'],'team',20,60,860,250,gs)
cell('request',v['intake'],'station',30,80,280,100,wrapper=True)
cell('desk',v['desk'],'station',540,80,240,100)
cell('volunteer',v['volunteer'],'team',80,390,300,100)
cell('notes',v['long'],'1',40,650,1100,240,'text;html=0;whiteSpace=wrap;fontFamily=Arial;fontSize=18;align=left;verticalAlign=top;')
cell('spaces',v['spaces'],'1',40,950,600,80,'text;html=0;whiteSpace=wrap;fontFamily=Arial;fontSize=18;align=left;verticalAlign=top;')
for id,source,target,label,parent in [('handoff','request','desk',v['edge'],'station'),('checkin','volunteer','request','簽到 / check in','team')]:
 c=E.SubElement(cells,'mxCell',id=id,value=label,source=source,target=target,parent=parent,edge='1',style='edgeStyle=orthogonalEdgeStyle;rounded=0;html=0;endArrow=block;startArrow=none;fontFamily=Arial;fontSize=16;')
 E.SubElement(c,'mxGeometry',relative='1',**{'as':'geometry'})
label=cell('handoff-label',v['spaces'],'handoff',0,-40,200,60,'text;html=0;align=center;verticalAlign=middle;whiteSpace=wrap;fontFamily=Arial;fontSize=16;')
label.find('mxGeometry').set('relative','1')
(p/'reading-day.drawio').write_text(E.tostring(root,encoding='unicode')+'\n')
bad=E.fromstring(E.tostring(root));bad.find(".//object[@id='request']/mxCell/mxGeometry").set('width','70');bad.find(".//mxCell[@id='desk']/mxGeometry").set('x','70');bad.find(".//mxCell[@id='volunteer']/mxGeometry").set('x','980');(p/'reading-day-bad.drawio').write_text(E.tostring(bad,encoding='unicode')+'\n')
missing=E.fromstring(E.tostring(root));missing.find(".//mxCell[@id='handoff']").set('target','absent-desk');(p/'reading-day-missing-target.drawio').write_text(E.tostring(missing,encoding='unicode')+'\n')
(p/'reading-day-malformed.drawio').write_text('<mxfile><diagram><broken')
plant='@startuml\nskinparam defaultFontName Arial\npackage "'+v['group']+'" as team {\npackage "'+v['title']+'" as station {\nclass "'+v['intake']+'" as request {\n'+'\n'.join(v['members'])+'\n}\nclass "'+v['desk']+'" as desk\n}\nclass "'+v['volunteer']+'" as volunteer\n}\nteam.station.request --> team.station.desk : '+v['edge']+'\nteam.volunteer --> team.station.request : 簽到 / check in\nnote "'+v['long'].replace('\n','\\n')+'" as notes\nnote "'+v['spaces'].replace('\n','\\n')+'" as spaces\n@enduml\n'
(p/'reading-day.puml').write_text(plant)
(p/'unsupported-sequence.mmd').write_text('sequenceDiagram\nparticipant request as '+v['intake']+'\nparticipant desk as '+v['desk']+'\nrequest->>desk: '+v['edge']+'\n')
(p/'unsupported-sequence.puml').write_text('@startuml\nparticipant "'+v['intake']+'" as request\nparticipant "'+v['desk']+'" as desk\nrequest -> desk : '+v['edge']+'\n@enduml\n')
(p/'malformed.mmd').write_text('flowchart LR\nrequest["unterminated\n')
base=['python3','skills/productive-ui/scripts/read-diagram.py'];runs=[]
for source,name,extra in [
 ('reading-day.mmd','mermaid-v2',[]),
 ('reading-day.excalidraw','excalidraw-good',[]),
 ('reading-day-bad.excalidraw','excalidraw-bad',[]),
 ('reading-day.puml','plantuml-good',['--plantuml-jar','.artifacts/diagram-adapters-29/tools/plantuml-1.2026.10.jar'])
]:
 cmd=base+[str(p/source),'--review','--module-root','.artifacts/diagram-adapters-29/tools','--render-dir',str(p/name),'--screenshot',str(p/(name+'.png')),'--output',str(p/(name+'.json'))]+extra
 r=subprocess.run(cmd,capture_output=True,text=True);record=dict(source=source,name=name,command=cmd,exit_code=r.returncode,stdout=r.stdout,stderr=r.stderr);runs.append(record)
 (p/'native-cli-first-matrix.json').write_text(json.dumps(runs,ensure_ascii=False,indent=2))
 out=json.loads((p/(name+'.json')).read_text()) if (p/(name+'.json')).exists() else {}
 print(json.dumps(dict(name=name,exit=r.returncode,status=out.get('status'),diagnostics=out.get('diagnostics'),review=out.get('review'),stderr=r.stderr),ensure_ascii=False),flush=True)
