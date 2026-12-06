async def run_owned_cli(args,stem):
 child=subprocess.Popen(args,cwd=BASE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
 CHILDREN.append(child)
 stdout,stderr=await asyncio.to_thread(child.communicate,timeout=90)
 result={'args':args,'pid':child.pid,'returncode':child.returncode,'stdout':stdout,'stderr':stderr}
 (E/(stem+'-process.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('CLI_RESULT',stem,child.pid,child.returncode,stdout[:7000],stderr[:1500])
 return result
await run_owned_cli(['python3','-B',str(BASE/'skills/productive-ui/scripts/apple-guidance.py'),'Dynamic Type','keyboard','--platform','iPhone','--framework','UIKit','--limit','1','--article','--format','json'],'apple-current-source')
await run_owned_cli(['python3','-B',str(BASE/'skills/productive-ui/scripts/read-diagram.py'),str(W/'repair-flow.svg'),'--format','svg','--review','--module-root',str(BASE),'--editorial-map',str(W/'repair-flow-map.json'),'--screenshot',str(E/'diagram-native-consumer.png'),'--output',str(E/'diagram-read-result.json')],'diagram-read')
model=json.loads((E/'diagram-read-result.json').read_text())
print('DIAGRAM_MODEL',json.dumps({'status':model.get('status'),'review':model.get('review'),'nodes':[{k:n.get(k) for k in ['id','label']} for n in model.get('pages',[{}])[0].get('nodes',[])],'edges':[{k:n.get(k) for k in ['id','source','target','label']} for n in model.get('pages',[{}])[0].get('edges',[])]},ensure_ascii=False))
await run_owned_cli(['node',str(BASE/'skills/productive-ui/scripts/export-diagram.mjs'),str(E/'diagram-read-result.json'),'--out',str(E/'diagram-delivery'),'--title','A repair, from arrival to collection','--caption','Missing parts return a repair to the bench when they arrive. Completed checks make it ready for its owner.','--width','1000','--module-root',str(BASE)],'diagram-export')
expected=json.loads((W/'repair-flow-map.json').read_text())
p0=model['pages'][0]
comparison={'originalSourceRetainedExactly':model['source_text']==(W/'repair-flow.svg').read_text(),'nodeIdsOrder':[n['id'] for n in p0['nodes']]==[n['id'] for n in expected['nodes']],'edgeIdsOrder':[n['id'] for n in p0['edges']]==[n['id'] for n in expected['edges']],'relationshipsExact':[{k:n[k] for k in ['id','source','target']} for n in p0['edges']]==[{k:n[k] for k in ['id','source','target']} for n in expected['edges']],'exportedSvgEqualsNativeSvg':(E/'diagram-delivery/diagram.svg').read_text()==p0['native_svg'],'review':model.get('review')}
(E/'diagram-semantic-comparison.json').write_text(json.dumps(comparison,indent=2))
print('DIAGRAM_COMPARE',json.dumps(comparison))
