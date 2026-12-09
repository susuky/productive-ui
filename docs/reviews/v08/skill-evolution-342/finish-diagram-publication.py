from pathlib import Path
import base64, json, os, shutil, subprocess
root=Path('/home/nvidia/ping/productive-ui')
art=root/'.artifacts/skill-evolution-342'
out=root/'evidence/v08/skill-evolution-342/diagram'
tools=art/'diagram-tools/scripts'
python=art/'python/bin/python'
folder=out/'final'
folder.mkdir(exist_ok=True)
for name in ['model.json','workflow.drawio','imported.json']:
    shutil.copyfile(out/'after'/name,folder/name)
source=(out/'after/workflow.html').read_text()
source=source.replace('aria-labelledby="title description"','aria-labelledby="workflow-title workflow-description"')
source=source.replace('id="title"','id="workflow-title"').replace('id="description"','id="workflow-description"')
(folder/'workflow.html').write_text(source)
messages=[
 {'jsonrpc':'2.0','id':1,'method':'initialize','params':{'protocolVersion':'2025-06-18','capabilities':{},'clientInfo':{'name':'productive-ui','version':'0.8'}}},
 {'jsonrpc':'2.0','method':'notifications/initialized'},
 {'jsonrpc':'2.0','id':2,'method':'tools/call','params':{'name':'check','arguments':{'path':str(folder/'workflow.html')}}},
 {'jsonrpc':'2.0','id':3,'method':'tools/call','params':{'name':'render','arguments':{'path':str(folder/'workflow.html'),'scale':1}}},
 {'jsonrpc':'2.0','id':4,'method':'tools/call','params':{'name':'export','arguments':{'path':str(folder/'workflow.html'),'format':'png'}}},
 {'jsonrpc':'2.0','id':5,'method':'tools/call','params':{'name':'export','arguments':{'path':str(folder/'workflow.html'),'format':'pdf'}}}
]
result=subprocess.run([str(python),'-B',str(tools/'mcp_server.py')],input=''.join(json.dumps(x)+'\n' for x in messages),
                      capture_output=True,text=True,timeout=100,
                      env={**os.environ,'PLAYWRIGHT_BROWSERS_PATH':'/home/nvidia/.cache/ms-playwright'})
(art/'diagram-final-mcp.stderr').write_text(result.stderr)
records=[]
for line in result.stdout.splitlines():
    answer=json.loads(line)
    for i,item in enumerate(answer.get('result',{}).get('content',[])):
        if item.get('type')=='image':
            name='final-render-'+str(i)+'.png'
            data=base64.b64decode(item.pop('data'));(out/name).write_bytes(data)
            item['saved_image']=name;item['bytes']=len(data)
    records.append(answer)
(out/'final-protocol.json').write_text(json.dumps(records,indent=2)+'\n')
svg=subprocess.run([str(python),'-B',str(tools/'export_svg.py'),str(folder/'workflow.html'),str(folder/'workflow.svg'),'--system-fonts'],capture_output=True,text=True)
(folder/'svg-export.log').write_text(svg.stdout+svg.stderr)
text=subprocess.run(['pdftotext',str(folder/'workflow.pdf'),str(folder/'workflow-pdf.txt')],capture_output=True,text=True)
raster=subprocess.run(['pdftoppm','-png','-singlefile','-scale-to','1200',str(folder/'workflow.pdf'),str(folder/'workflow-pdf')],capture_output=True,text=True)
check=next(x for x in records if x.get('id')==2)
check_text='\n'.join(c.get('text','') for c in check.get('result',{}).get('content',[]))
proof={'first_finding':'Both initial exports used bare SVG title/description IDs. Original check outputs remain.',
       'source_correction':'Use workflow-title/workflow-description and update aria-labelledby.',
       'mcp_exit':result.returncode,'check_text':check_text,'svg_exit':svg.returncode,
       'pdf_text_exit':text.returncode,'pdf_raster_exit':raster.returncode,
       'native_source_same':(folder/'workflow.drawio').read_bytes()==(out/'after/workflow.drawio').read_bytes(),
       'complete_model_same':(folder/'model.json').read_bytes()==(out/'after/model.json').read_bytes(),
       'pdf_contains_full_correction':all(t in (folder/'workflow-pdf.txt').read_text() for t in ['Scan and check','every frame']),
       'exports':[{'name':name,'bytes':(folder/name).stat().st_size} for name in ['workflow.svg','workflow.png','workflow.pdf']]}
(out/'final-proof.json').write_text(json.dumps(proof,indent=2)+'\n')
print(json.dumps(proof,indent=2))
