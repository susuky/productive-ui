import json,subprocess,datetime,base64,zlib,urllib.parse,html
from pathlib import Path
base=Path('evidence/v08/ordinary-cold-25-phase2'); d=base/'helper-probes';d.mkdir(exist_ok=True)
script=base/'sources/productive-ui/skills/productive-ui/scripts'
original={'page1':'閱讀日・入口 / Accueil','page2':'借物 — Café Léa','group':'志工組 / Équipe','node1':'林庭安 — 書籤 3 張','node2':'美咲・返却を確認\nKeep the last line.\n','edge':'交接 / prêt','compressedNode':'錄音機 🎙️ — retour dimanche'}
q=lambda s:html.escape(s,quote=True).replace('\n','&#10;')
p1='<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="team" value="'+q(original['group'])+'" style="group" vertex="1" parent="1"><mxGeometry x="20" y="30" width="400" height="200" as="geometry"/></mxCell><mxCell id="volunteer" value="'+q(original['node1'])+'" vertex="1" parent="team"><mxGeometry x="20" y="20" width="120" height="50" as="geometry"/></mxCell><mxCell id="desk" value="'+q(original['node2'])+'" vertex="1" parent="team"><mxGeometry x="220" y="20" width="140" height="80" as="geometry"/></mxCell><mxCell id="handoff" value="'+q(original['edge'])+'" edge="1" source="volunteer" target="desk" parent="team" style="endArrow=block"><mxGeometry relative="1" as="geometry"/></mxCell></root></mxGraphModel>'
p2='<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="recorder" value="'+q(original['compressedNode'])+'" vertex="1" parent="1"><mxGeometry x="40" y="40" width="180" height="80" as="geometry"/></mxCell></root></mxGraphModel>'
c=zlib.compressobj(wbits=-15);packed=base64.b64encode(c.compress(urllib.parse.quote(p2,safe='').encode())+c.flush()).decode()
xml='<mxfile><diagram id="welcome-page" name="'+q(original['page1'])+'">'+p1+'</diagram><diagram id="loan-page" name="'+q(original['page2'])+'">'+packed+'</diagram></mxfile>'
(d/'original-strings.json').write_text(json.dumps(original,ensure_ascii=False,indent=2));(d/'ordinary-two-page.drawio').write_text(xml)
master={'$description':'Original review fixture, not a product token change.','palette':{'$type':'color','ink':{'$value':{'colorSpace':'srgb','components':[0.12,0.16,0.2],'alpha':1}}},'space':{'$type':'dimension','control':{'$value':{'value':12,'unit':'px'}}},'text':{'$type':'color','primary':{'$value':'{palette.ink}'}},'font':{'family':{'$type':'fontFamily','$value':['Noto Sans TC','system-ui','sans-serif']},'weight':{'$type':'fontWeight','$value':500}},'motion':{'brief':{'$type':'duration','$value':{'value':140,'unit':'ms'}}}}
page={'space':{'control':{'$type':'dimension','$value':{'value':16,'unit':'px'}}}}
(d/'master.tokens.json').write_text(json.dumps(master,ensure_ascii=False,indent=2));(d/'page.tokens.json').write_text(json.dumps(page,ensure_ascii=False,indent=2))
commands=[['python3',str(script/'read-diagram.py'),str(d/'ordinary-two-page.drawio'),'--list'],['python3',str(script/'read-diagram.py'),str(d/'ordinary-two-page.drawio'),'--page','all','--output',str(d/'ordinary-two-page-extracted.json')],['python3',str(script/'export-design-system.py'),str(d/'master.tokens.json'),'--out',str(d/'generated-master')],['python3',str(script/'export-design-system.py'),str(d/'master.tokens.json'),'--page',str(d/'page.tokens.json'),'--selector',':root[data-design-page="reading"]','--out',str(d/'generated-page')]]
results=[]
for cmd in commands:
 t=datetime.datetime.now(datetime.timezone.utc).isoformat(); r=subprocess.run(cmd,text=True,capture_output=True);results.append({'startedAt':t,'command':cmd,'exitCode':r.returncode,'stdout':r.stdout,'stderr':r.stderr})
(d/'execution.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));print(json.dumps(results,ensure_ascii=False,indent=2))
for name in ['ordinary-two-page-extracted.json','generated-master.css','generated-page.css']:
 p=d/name
 if p.exists():print('\nFILE '+name+'\n'+p.read_text())