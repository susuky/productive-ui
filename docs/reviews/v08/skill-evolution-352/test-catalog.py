from pathlib import Path
import json,subprocess,os
root=Path(__file__).resolve().parent
repo=root.parents[3]
ev=repo/'evidence/v08/skill-evolution-352/catalog'
ev.mkdir(parents=True,exist_ok=True)
before=root.parent/'skill-evolution-342/after/scripts/design-catalog.py'
after=root/'after/scripts/design-catalog.py'
cases=[
 ('winui-original',['search','winui','focus keyboard navigation','--kind','stack'],['winui']),
 ('winui-explicit',['search','focus keyboard navigation','--kind','stack','--stack','winui'],['winui']),
 ('windows-app-sdk',['search','Windows App SDK','focus keyboard navigation','--kind','stack'],['winui']),
 ('winui3',['search','WinUI 3 focus keyboard navigation','--kind','stack'],['winui']),
 ('wpf-name',['search','Windows Presentation Foundation keyboard validation','--kind','stack'],['wpf']),
 ('avalonia-name',['search','Avalonia UI keyboard navigation','--kind','stack'],['avalonia']),
 ('openjfx',['search','OpenJFX table focus keyboard','--kind','stack','--version','21'],['javafx']),
 ('react-native',['search','React Native focus keyboard navigation','--kind','stack','--version','0.88'],['react-native']),
 ('react-dom-native-control',['search','React native dialog focus keyboard','--kind','stack','--stack','react'],['react']),
 ('next-js',['search','Next.js routing client state','--kind','stack'],['nextjs']),
 ('two-frameworks',['search','WinUI and WPF keyboard focus','--kind','stack'],['winui','wpf']),
 ('unknown-explicit',['search','focus keyboard','--kind','stack','--stack','unsupported-os'],None),
 ('generic-style',['search','ceramics warm shop','--kind','style'],None),
 ('generic-platform',['search','windows keyboard','--kind','stack'],None)
]
rows=[]
for name,args,wanted in cases:
    results={}
    for version,script in [('before',before),('after',after)]:
        command=['python3','-B',str(script),*args]
        process=subprocess.run(command,capture_output=True,text=True,env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1'})
        result={'argv':command,'exitCode':process.returncode,'stdout':process.stdout,'stderr':process.stderr}
        (ev/(name+'-'+version+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
        try: result['parsed']=json.loads(process.stdout)
        except json.JSONDecodeError: result['parsed']=None
        results[version]=result
    output=results['after']['parsed']
    ids=[x['id'] for x in output.get('results',[])] if output else []
    passed=(set(ids)==set(wanted)) if wanted is not None else (results['after']['exitCode']!=0 if name=='unknown-explicit' else results['after']['exitCode']==0)
    row={'case':name,'beforeIds':[x['id'] for x in (results['before']['parsed'] or {}).get('results',[])],
         'afterIds':ids,'afterExit':results['after']['exitCode'],'constraint':output.get('stack_constraint') if output else None,
         'expectedIds':wanted,'passed':passed}
    if name=='generic-style':
        row['unchangedFullOutput']=results['before']['stdout']==results['after']['stdout']
        row['passed'] &= row['unchangedFullOutput']
    if name=='generic-platform':
        row['notBoundToOneFramework']=not output.get('stack_constraint')
        row['passed'] &= row['notBoundToOneFramework']
    rows.append(row)
(ev/'summary.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(rows,ensure_ascii=False,indent=2))
raise SystemExit(0 if all(x['passed'] for x in rows) else 1)
