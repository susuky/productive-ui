from pathlib import Path
import base64, copy, html, json, os, subprocess, sys
import xml.etree.ElementTree as ET

root=Path('/home/nvidia/ping/productive-ui')
art=root/'.artifacts/skill-evolution-342'
out=root/'evidence/v08/skill-evolution-342/diagram'
out.mkdir(parents=True,exist_ok=True)
tools=art/'diagram-tools/scripts'
python=art/'python/bin/python'
profile={'name':'Silver Room publication','paper':'#f6f5ec','ink':'#1e4539','rule':'#bcc8b8',
         'accent':'#e9cf87','font':'Arial, sans-serif','nodeWidth':210,'nodeHeight':90}
(out/'silver-room-profile.json').write_text(json.dumps(profile,indent=2)+'\n')
model={'title':'From intake to original delivery','nodes':[
 {'id':'requirements','label':['Supply requirements'],'detail':'Customer','x':180,'y':130},
 {'id':'intake','label':['Receive originals'],'detail':'Lab','x':180,'y':330},
 {'id':'scan','label':['Scan each roll'],'detail':'Keep full frames','x':455,'y':330},
 {'id':'review','label':['Review the scans'],'detail':'Customer','x':455,'y':130},
 {'id':'delivery','label':['Deliver originals'],'detail':'JPEG, TIFF and note','x':730,'y':330}],
 'edges':[
 {'id':'e-intake','source':'requirements','target':'intake','path':'M285 220V330'},
 {'id':'e-scan','source':'intake','target':'scan','path':'M390 375H455'},
 {'id':'e-review','source':'scan','target':'review','path':'M560 330V220'},
 {'id':'e-deliver','source':'review','target':'delivery','path':'M665 175H835V330'}]}
def write_version(version,value):
    folder=out/version
    folder.mkdir(exist_ok=True)
    (folder/'model.json').write_text(json.dumps(value,indent=2)+'\n')
    svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="500" viewBox="0 0 1000 500" role="img" aria-labelledby="title description" style="background:'+profile['paper']+'">',
         '<title id="title">'+value['title']+'</title>',
         '<desc id="description">A customer supplies complete requirements. The lab receives originals and scans each roll. The customer reviews the scans before the lab delivers the original files.</desc>',
         '<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="'+profile['ink']+'"/></marker></defs>',
         '<text x="32" y="50" font-family="Arial, sans-serif" font-size="28" font-weight="600" fill="'+profile['ink']+'">'+value['title']+'</text>',
         '<line x1="32" y1="274" x2="968" y2="274" stroke="'+profile['rule']+'" stroke-width="1"/>',
         '<text x="32" y="180" font-family="Arial, sans-serif" font-size="16" fill="'+profile['ink']+'">Customer</text>',
         '<text x="32" y="380" font-family="Arial, sans-serif" font-size="16" fill="'+profile['ink']+'">Lab</text>']
    for e in value['edges']:
        svg.append('<path id="'+e['id']+'" d="'+e['path']+'" fill="none" stroke="'+profile['ink']+'" stroke-width="2" marker-end="url(#arrow)"/>')
    for n in value['nodes']:
        x,y=n['x'],n['y']
        svg.append('<g id="'+n['id']+'"><rect x="'+str(x)+'" y="'+str(y)+'" width="210" height="90" rx="3" fill="'+('#e9cf87' if n['id']=='delivery' else '#ffffff')+'" stroke="'+profile['rule']+'" stroke-width="1"/>')
        first=y+(31 if len(n['label'])>1 else 37)
        for i,line in enumerate(n['label']):
            svg.append('<text x="'+str(x+105)+'" y="'+str(first+i*20)+'" font-family="Arial, sans-serif" font-size="16" font-weight="600" text-anchor="middle" fill="'+profile['ink']+'">'+html.escape(line)+'</text>')
        svg.append('<text x="'+str(x+105)+'" y="'+str(y+75 if len(n['label'])>1 else y+62)+'" font-family="Arial, sans-serif" font-size="13" text-anchor="middle" fill="'+profile['ink']+'">'+html.escape(n['detail'])+'</text></g>')
    svg.append('</svg>')
    page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+value['title']+'</title><style>body{margin:0;background:#f6f5ec}svg{display:block;max-width:100%;height:auto}</style></head><body>'+''.join(svg)+'</body></html>'
    (folder/'workflow.html').write_text(page)
    mx=ET.Element('mxfile');d=ET.SubElement(mx,'diagram',id='workflow',name='Workflow');g=ET.SubElement(d,'mxGraphModel');r=ET.SubElement(g,'root')
    ET.SubElement(r,'mxCell',id='0');ET.SubElement(r,'mxCell',id='1',parent='0')
    for n in value['nodes']:
        cell=ET.SubElement(r,'mxCell',id=n['id'],value=' '.join(n['label'])+' — '+n['detail'],vertex='1',parent='1',style='rounded=0;whiteSpace=wrap;html=1;')
        ET.SubElement(cell,'mxGeometry',{'x':str(n['x']),'y':str(n['y']),'width':'210','height':'90','as':'geometry'})
    for e in value['edges']:
        cell=ET.SubElement(r,'mxCell',id=e['id'],edge='1',parent='1',source=e['source'],target=e['target'],style='endArrow=block;')
        ET.SubElement(cell,'mxGeometry',{'relative':'1','as':'geometry'})
    (folder/'workflow.drawio').write_text(ET.tostring(mx,encoding='unicode'))
    return folder
server=subprocess.Popen([str(python),'-B',str(tools/'mcp_server.py')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=open(art/'diagram-mcp.stderr','w'),text=True,env={**os.environ,'PLAYWRIGHT_BROWSERS_PATH':'/home/nvidia/.cache/ms-playwright'})
serial=0
def call(method,params):
    global serial
    serial+=1;server.stdin.write(json.dumps({'jsonrpc':'2.0','id':serial,'method':method,'params':params})+'\n');server.stdin.flush()
    while True:
        line=server.stdout.readline()
        if not line: raise RuntimeError('MCP server ended before response')
        answer=json.loads(line)
        if answer.get('id')==serial:return answer
def retain(name,response):
    compact=copy.deepcopy(response)
    for index,item in enumerate(compact.get('result',{}).get('content',[])):
        if item.get('type')=='image':
            image=base64.b64decode(item.pop('data'))
            file=out/(name+'-'+str(index)+'.png');file.write_bytes(image)
            item['saved_image']=file.name;item['bytes']=len(image)
    (out/(name+'.json')).write_text(json.dumps(compact,indent=2)+'\n')
    return compact
try:
    retain('initialize',call('initialize',{'protocolVersion':'2025-06-18','capabilities':{},'clientInfo':{'name':'productive-ui','version':'0.8'}}))
    server.stdin.write(json.dumps({'jsonrpc':'2.0','method':'notifications/initialized'})+'\n');server.stdin.flush()
    retain('tool-contract',call('tools/list',{}))
    reports=[]
    for version in ['before','after']:
        current=copy.deepcopy(model)
        if version=='after':
            current['nodes'][2]['label']=['Scan and check','every frame']
        folder=write_version(version,current)
        extractor=subprocess.run([str(python),'-B',str(tools/'drawio_extract.py'),str(folder/'workflow.drawio'),'--json','--out',str(folder/'imported.json')],capture_output=True,text=True)
        (folder/'import.log').write_text(extractor.stdout+extractor.stderr)
        imported=json.loads((folder/'imported.json').read_text())['pages'][0]
        expected_nodes={n['id']:' '.join(n['label'])+' — '+n['detail'] for n in current['nodes']}
        actual_nodes={n['id']:n['label'] for n in imported['nodes']}
        expected_edges={(e['id'],e['source'],e['target']) for e in current['edges']}
        actual_edges={(e['id'],e['source'],e['target']) for e in imported['edges']}
        check=retain(version+'-check',call('tools/call',{'name':'check','arguments':{'path':str(folder/'workflow.html')}}))
        render=retain(version+'-render',call('tools/call',{'name':'render','arguments':{'path':str(folder/'workflow.html'),'scale':1}}))
        exports=[]
        for fmt in ['png','pdf']:
            response=retain(version+'-'+fmt,call('tools/call',{'name':'export','arguments':{'path':str(folder/'workflow.html'),'format':fmt}}))
            exports.append({'format':fmt,'is_error':response.get('result',{}).get('isError',False)})
        svg=subprocess.run([str(python),'-B',str(tools/'export_svg.py'),str(folder/'workflow.html'),str(folder/'workflow.svg'),'--system-fonts'],capture_output=True,text=True)
        (folder/'svg-export.log').write_text(svg.stdout+svg.stderr)
        pdftext=subprocess.run(['pdftotext',str(folder/'workflow.pdf'),str(folder/'workflow-pdf.txt')],capture_output=True,text=True)
        pdfinfo=subprocess.run(['pdfinfo',str(folder/'workflow.pdf')],capture_output=True,text=True)
        (folder/'pdfinfo.txt').write_text(pdfinfo.stdout+pdfinfo.stderr)
        reports.append({'version':version,'native_node_values_equal':expected_nodes==actual_nodes,'native_edges_equal':expected_edges==actual_edges,
                        'check_is_error':check.get('result',{}).get('isError',False),'render_is_error':render.get('result',{}).get('isError',False),
                        'exports':exports,'svg_exit':svg.returncode,'pdf_text_exit':pdftext.returncode,
                        'pdf_contains_changed_label': all(v in (folder/'workflow-pdf.txt').read_text() for v in current['nodes'][2]['label'])})
    report={'purpose':'Operate the prepared publication workflow, import complete native node/edge values, apply a meaningful source correction and regenerate native, SVG, PNG and PDF outputs.','versions':reports}
    (out/'workflow-proof.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2),flush=True)
finally:
    if server.poll() is None:
        server.stdin.close();server.wait(timeout=15)
