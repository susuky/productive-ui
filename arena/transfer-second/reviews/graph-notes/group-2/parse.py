from pathlib import Path
import sys, json, subprocess, xml.etree.ElementTree as ET
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here
root=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else here.parent.parent
cfg=json.loads((root/'review.json').read_text())
dot=(root/'original/exhibit.dot').read_text()
changed=dot.replace('digraph exhibit {','digraph exhibit { // Proof 02 – 保留').replace('review_design [label="Review"]','review_design [label="Copy review"]')
notes=cfg["noteInputs"]
def summary(graph):
 nodes={n['_gvid']:n for n in graph.get('objects',[]) if 'label' in n and 'nodes' not in n}
 edges=sorted([nodes[e['tail']]['name']+'->'+nodes[e['head']]['name'] for e in graph.get('edges',[])])
 return dict(labels={n['name']:n['label'] for n in nodes.values()},edges=edges)
def parse(raw):
 proc=subprocess.run(['dot','-Tjson'],input=raw,text=True,capture_output=True)
 return summary(json.loads(proc.stdout)) if proc.returncode==0 else {'error':proc.stderr}
initial=parse(dot)
expected=parse(changed)
def checkwork(f,kind):
 data=json.loads(f.read_text())
 ns=data['notes']
 if isinstance(ns,list):ns={n['node']:n['text'] for n in ns}
 actual=data['dot']
 target=dot if kind=='short' else changed
 newnotes={'review_design':notes['review_design']} if kind=='short' else dict(notes)
 if kind=='receiver':newnotes['review_access']+='\n手機更正 · 03'
 selected='review_access' if kind=='receiver' else 'review_design'
 return dict(sourceExact=actual==target,expectedLength=len(target),actualLength=len(actual),last=repr(actual[-20:]),notesExact=ns==newnotes,notes=ns,sourceGraph=parse(actual)==(initial if kind=='short' else expected),selectionMatch=data.get('selected')==selected,selected=data.get('selected'),direction=data.get('direction'),depth=data.get('depth'),view=data.get('camera',data.get('viewport',data.get('view'))))
for q in ['Q11','Q28','Q26','Q31']:
 rootOut=base/q
 dd=rootOut/'1440x900/desktop'
 ws={}
 for sz in cfg['viewports'][1:]:
  f=rootOut/('x'.join(map(str,sz)))/'short.json'
  if f.exists():ws[str(f.relative_to(rootOut))]=checkwork(f,'short')
 for k,f in [('desktop',dd/'handoff.json'),('receiver',rootOut/'390x844/receive/corrected.json'),('after-error',dd/'after-error.json'),('after-native',dd/'after-native.json'),('after-import',dd/'after-import.json')]:
  if f.exists():ws[str(f.relative_to(rootOut))]=checkwork(f,k)
 w=json.loads((dd/'handoff.json').read_text())
 (dd/'extracted-from-handoff.dot').write_text(w['dot'])
 o={'workspaces':ws,'exhibit':initial,'renamed':expected}
 for nm in ['source.dot','extracted-from-handoff.dot','graphviz.xdot','graphviz.json','graphviz.svg']:
  f=dd/nm
  if not f.exists():continue
  if nm.endswith('.svg'):
   element=ET.parse(f)
   nodes={n.findtext('{*}title'):n.findtext('{*}text') for n in element.iterfind('.//{*}g[@class="node"]')}
   edges=sorted([e.findtext('{*}title') for e in element.iterfind('.//{*}g[@class="edge"]')])
   graph=dict(labels=nodes,edges=edges)
  elif nm.endswith('.json'):graph=summary(json.loads(f.read_text()))
  else:graph=parse(f.read_text())
  o[nm]=dict(expectedGraph=graph==expected,graph=graph)
  if nm.endswith('.dot'):o[nm]['exactDOT']=f.read_text()==changed
 for nm in ['graphviz.plain','graphviz.ps']:
  f=dd/nm
  if f.exists():o[nm]={'firstLine':f.read_text().splitlines()[0],'bytes':f.stat().st_size}
 (rootOut/'parsed.json').write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
 print(q,[(f,d.get('expectedGraph'),d.get('exactDOT')) for f,d in o.items() if 'expectedGraph' in d])
 for f,s in ws.items():
  print(' ',f,s['sourceExact'],s['notesExact'],s['sourceGraph'],s['selectionMatch'],s['direction'],s['actualLength'],s['expectedLength'])

