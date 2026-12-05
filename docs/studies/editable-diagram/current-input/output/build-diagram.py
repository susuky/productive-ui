from pathlib import Path
import json, html, datetime, math
ROOT=Path('docs/studies/editable-diagram/current-input')
OUT=ROOT/'output'; TMP=ROOT/'temporary'
OUT.mkdir(exist_ok=True); TMP.mkdir(exist_ok=True)
W,H=1320,1050
metrics_path=OUT/'native-text-metrics.json'
text_metrics=json.loads(metrics_path.read_text()) if metrics_path.exists() else {}
C={'canvas':'#f8f7f3','ink':'#183a3b','text':'#243c3a','muted':'#526661','boundary':'#eeeee7','line':'#ccd4cd','white':'#ffffff','upload':'#286f61','ask':'#77529b','askbg':'#f0eaf7','uploadbg':'#e7f0e9','neutral':'#536964'}
nodes=[
 {'id':'reader','label':'Reader','kind':'person','detail':[],'flows':['upload','ask'],'x':45,'y':220,'w':220,'h':76},
 {'id':'web','label':'Web app','kind':'app','detail':['Upload · search · ask'],'flows':['upload','ask'],'x':45,'y':390,'w':220,'h':130},
 {'id':'google','label':'Google','kind':'external','detail':['Identity provider'],'flows':['upload','ask'],'x':45,'y':650,'w':220,'h':90},
 {'id':'api','label':'API','kind':'app','detail':['Document operations'],'flows':['upload','ask'],'x':370,'y':390,'w':220,'h':130},
 {'id':'postgres','label':'PostgreSQL','kind':'store','detail':['Document metadata'],'flows':['upload'],'x':370,'y':210,'w':220,'h':100},
 {'id':'original','label':'Object storage','kind':'document','detail':['Original PDF','Pages kept intact'],'flows':['upload','ask'],'x':680,'y':210,'w':240,'h':130},
 {'id':'queue','label':'Job queue','kind':'service','detail':['Parsing jobs'],'flows':['upload'],'x':680,'y':390,'w':210,'h':100},
 {'id':'worker','label':'Worker','kind':'service','detail':['Extract PDF text'],'flows':['upload'],'x':1010,'y':390,'w':210,'h':100},
 {'id':'index','label':'Search index','kind':'store','detail':['Passages by document','with source page numbers'],'flows':['upload','ask'],'x':1010,'y':640,'w':210,'h':120},
 {'id':'llm','label':'LLM','kind':'external','detail':['Grounded answer','with source citations'],'flows':['ask'],'x':680,'y':865,'w':240,'h':110},
 {'id':'sources','label':'Source pages','kind':'artifact','detail':['Quoted passages','from original PDF'],'flows':['ask'],'x':1010,'y':865,'w':210,'h':110}
]
edges=[
 {'id':'use','from':'reader','to':'web','label':['Read / manage'],'xy':[170,348],'points':[[155,296],[155,390]],'flows':['upload','ask'],'role':'neutral'},
 {'id':'auth','from':'web','to':'google','label':['Sign in'],'xy':[169,590],'points':[[155,520],[155,650]],'flows':['upload','ask'],'role':'neutral','both':True},
 {'id':'requests','from':'web','to':'api','label':['Requests'],'xy':[281,440],'points':[[265,455],[370,455]],'flows':['upload','ask'],'role':'neutral','both':True},
 {'id':'metadata','from':'api','to':'postgres','label':['Metadata'],'xy':[492,354],'points':[[480,390],[480,310]],'flows':['upload'],'role':'upload'},
 {'id':'store','from':'api','to':'original','label':['Save PDF'],'xy':[643,362],'points':[[590,422],[635,422],[635,275],[680,275]],'flows':['upload'],'role':'upload'},
 {'id':'enqueue','from':'api','to':'queue','label':['Enqueue'],'xy':[599,442],'points':[[590,462],[680,462]],'flows':['upload'],'role':'upload'},
 {'id':'consume','from':'queue','to':'worker','label':['Consume'],'xy':[912,426],'points':[[890,440],[1010,440]],'flows':['upload'],'role':'upload'},
 {'id':'read','from':'original','to':'worker','label':['Read PDF'],'xy':[964,259],'points':[[920,275],[1115,275],[1115,390]],'flows':['upload'],'role':'upload'},
 {'id':'indexing','from':'worker','to':'index','label':['Index text','by page'],'xy':[1130,556],'points':[[1115,490],[1115,640]],'flows':['upload'],'role':'upload'},
 {'id':'retrieve','from':'api','to':'index','label':['Search library / retrieve passages','Questions use the selected PDF'],'xy':[680,663],'points':[[590,500],[635,500],[635,700],[1010,700]],'flows':['ask'],'role':'ask','both':True},
 {'id':'answer','from':'api','to':'llm','label':['Question + matched passages','Answer + source-page links'],'xy':[497,812],'points':[[480,520],[480,920],[680,920]],'flows':['ask'],'role':'ask','both':True},
 {'id':'citations','from':'llm','to':'sources','label':['Citations'],'xy':[930,906],'points':[[920,920],[1010,920]],'flows':['ask'],'role':'ask'}
]
model={'title':'From PDF to cited answer','description':'Architecture of a small document-reading app. Original PDFs remain in object storage. Extracted passages retain source page numbers, so answers link to the original pages.','nodes':nodes,'edges':edges,'groups':[{'id':'backend','label':'Document service','members':['api','postgres','original','queue','worker','index']}],'canvas':{'width':W,'height':H},'legend':{'upload':'Upload & parse','ask':'Search & answer','neutral':'Reader / identity / API traffic'}}
(OUT/'architecture.json').write_text(json.dumps(model,indent=2)+'\n')
primitives=[]; seq=0
def add(type,id,**kw):primitives.append({'type':type,'id':id,**kw})
def rect(id,x,y,w,h,fill,stroke=None,r=12,**kw):add('rectangle',id,x=x,y=y,w=w,h=h,fill=fill,stroke=stroke or 'transparent',r=r,**kw)
def line(id,pts,color,width=2,**kw):add('line',id,points=pts,color=color,width=width,**kw)
def text(id,x,y,value,size=18,color=None,**kw):add('text',id,x=x,y=y,text=value,size=size,color=color or C['text'],**kw)
rect('canvas',0,0,W,H,C['canvas'],r=0,locked=True)
text('eyebrow',45,48,'DOCUMENT READER  /  ARCHITECTURE',14,C['muted'],spacing=1.2)
text('title',45,98,model['title'],38,C['ink'])
line('header-line',[[45,127],[1275,127]],C['line'],1)
line('legend-upload',[[972,49],[1000,49]],C['upload'],3)
text('legend-upload-text',1011,55,'Upload & parse',16,C['upload'])
line('legend-ask',[[972,82],[1000,82]],C['ask'],3)
text('legend-ask-text',1011,88,'Search & answer',16,C['ask'])
rect('backend',330,150,940,650,C['boundary'],C['line'],20)
text('backend-title',350,179,'DOCUMENT SERVICE',13,C['muted'],spacing=1.1)
text('ingest-step',680,185,'01   KEEP + PROCESS THE FILE',13,C['upload'],spacing=.6)
text('answer-step',1010,839,'02   ANSWER WITH SOURCES',13,C['ask'],spacing=.6)
for e in edges:
 line(e['id'],e['points'],C[e['role']],2.3,arrow=True,both=e.get('both',False),fromId=e['from'],toId=e['to'],flows=e['flows'])
 for i,label in enumerate(e['label']):
  text(e['id']+'-label-'+str(i),e['xy'][0],e['xy'][1]+i*22,label,16 if i==0 else 15,C[e['role']],flows=e['flows'],edgeLabel=True)
for n in nodes:
 x,y,w,h=n['x'],n['y'],n['w'],n['h']; gid='g-'+n['id']; flows=n['flows']
 if n['kind']=='person':
  add('ellipse','reader-head',x=x+22,y=y+17,w=25,h=25,fill=C['canvas'],stroke=C['neutral'],group=gid,flows=flows)
  line('reader-shoulders',[[x+10,y+62],[x+10,y+56],[x+16,y+46],[x+52,y+46],[x+58,y+56],[x+58,y+62]],C['neutral'],1.5,group=gid,flows=flows)
  text('reader-label',x+77,y+48,'Reader',23,C['ink'],group=gid,flows=flows)
  continue
 fill=C['ink'] if n['kind']=='app' else C['askbg'] if n['id']=='llm' else C['white']
 stroke=C['ink'] if n['kind']=='app' else C['upload'] if n['kind'] in ['document','artifact'] else C['line']
 rect(n['id'],x,y,w,h,fill,stroke,12,group=gid,flows=flows)
 fg=C['white'] if n['kind']=='app' else C['ink']
 muted='#d4e6df' if n['kind']=='app' else C['muted']
 titleSize=22 if n['id'] not in ['original','sources'] else 21
 text(n['id']+'-title',x+20,y+35,n['label'],titleSize,fg,group=gid,flows=flows)
 for i,d in enumerate(n['detail']):
  text(n['id']+'-detail-'+str(i),x+20,y+66+i*22,d,15.5,muted,group=gid,flows=flows)
 if n['kind'] in ['document','artifact']:
  # Native editable paper icon. The original and cited pages share this shape and color.
  px=x+w-43; py=y+20
  line(n['id']+'-paper',[[px,py],[px+18,py],[px+26,py+8],[px+26,py+35],[px,py+35],[px,py]],C['upload'],1.5,group=gid,flows=flows)
  line(n['id']+'-fold',[[px+18,py],[px+18,py+8],[px+26,py+8]],C['upload'],1.5,group=gid,flows=flows)
  for j in range(2):
   line(n['id']+'-paperline'+str(j),[[px+6,py+18+j*6],[px+20,py+18+j*6]],C['upload'],1.3,group=gid,flows=flows)
text('external-label',680,1004,'External model',13,C['muted'])
line('footer-line',[[45,1008],[630,1008]],C['line'],1)
text('footer-text',45,1035,'Every citation carries the document ID + page number back to the original PDF.',16,C['muted'])
def attrs(p):
 return (' data-flows="'+','.join(p.get('flows',[]))+'"' if p.get('flows') else '') + (' data-edge-label="true"' if p.get('edgeLabel') else '')
def svg_from(prims,width=W,height=H,title=model['title']):
 parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="diagram-title diagram-description">',f'<title id="diagram-title">{html.escape(title)}</title><desc id="diagram-description">{html.escape(model["description"])}</desc>','<defs>']
 for role in ['neutral','upload','ask']:
  parts.append(f'<marker id="arrow-{role}" markerWidth="10" markerHeight="10" refX="8.5" refY="5" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M1 1 L8.5 5 L1 9" fill="none" stroke="{C[role]}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></marker>')
 parts.append('</defs><g font-family="Arial, Helvetica, sans-serif">')
 for p in prims:
  at=attrs(p); pid=html.escape(p['id'])
  if p['type'] in ['rectangle','ellipse']:
   if p['type']=='rectangle':
    parts.append(f'<rect id="{pid}" x="{p["x"]}" y="{p["y"]}" width="{p["w"]}" height="{p["h"]}" rx="{p["r"]}" fill="{p["fill"]}" stroke="{p["stroke"]}" stroke-width="1.3"{at}/>')
   else:parts.append(f'<ellipse id="{pid}" cx="{p["x"]+p["w"]/2}" cy="{p["y"]+p["h"]/2}" rx="{p["w"]/2}" ry="{p["h"]/2}" fill="{p["fill"]}" stroke="{p["stroke"]}" stroke-width="1.5"{at}/>')
  elif p['type']=='text':
   parts.append(f'<text id="{pid}" x="{p["x"]}" y="{p["y"]}" font-size="{p["size"]}" fill="{p["color"]}" letter-spacing="{p.get("spacing",0)}"{at}>{html.escape(p["text"])}</text>')
  else:
   points=' '.join(f'{x},{y}' for x,y in p['points'])
   marker=''
   if p.get('arrow'):
    role=next(k for k in ['neutral','upload','ask'] if C[k]==p['color'])
    marker=f' marker-end="url(#arrow-{role})"'+(f' marker-start="url(#arrow-{role})"' if p.get('both') else '')
   parts.append(f'<polyline id="{pid}" points="{points}" fill="none" stroke="{p["color"]}" stroke-width="{p["width"]}" stroke-linejoin="round" stroke-linecap="round"{marker}{at}/>')
 parts.append('</g></svg>')
 return '\n'.join(parts)
svg=svg_from(primitives)
(OUT/'document-reader.svg').write_text(svg+'\n')
(TMP/'composition-a.svg').write_text(svg+'\n')
def excalidraw(prims):
 elements=[]
 for i,p in enumerate(prims):
  kind=p['type']
  base={'id':p['id'],'type':'arrow' if p.get('arrow') else kind,'angle':0,'strokeColor':p.get('stroke',p.get('color',C['text'])),'backgroundColor':p.get('fill','transparent'),'fillStyle':'solid','strokeWidth':p.get('width',1.3),'strokeStyle':'solid','roughness':0,'opacity':100,'groupIds':[p['group']] if p.get('group') else [],'frameId':None,'roundness':{'type':3} if p.get('r',0)>0 else None,'seed':1000+i,'version':1,'versionNonce':2000+i,'isDeleted':False,'boundElements':[],'updated':1796431412000,'link':None,'locked':p.get('locked',False)}
  if kind in ['rectangle','ellipse']:
   base.update(x=p['x'],y=p['y'],width=p['w'],height=p['h'])
  elif kind=='text':
   # SVG baseline maps to native text top. Dimensions are measured after browser import.
   base.update(x=p['x'],y=p['y']-p['size'],width=text_metrics.get(p['id'],max(10,len(p['text'])*p['size']*.66)),height=p['size']*1.25,fontSize=p['size'],fontFamily=2,text=p['text'],originalText=p['text'],textAlign='left',verticalAlign='top',containerId=None,autoResize=True,lineHeight=1.25,baseline=p['size'])
  else:
   xs=[v[0] for v in p['points']];ys=[v[1] for v in p['points']];x,y=xs[0],ys[0]
   base.update(x=x,y=y,width=max(xs)-min(xs),height=max(ys)-min(ys),points=[[a-x,b-y] for a,b in p['points']],lastCommittedPoint=None,startBinding=None,endBinding=None,startArrowhead='arrow' if p.get('both') else None,endArrowhead='arrow' if p.get('arrow') else None)
   if p.get('arrow'):
    # Native bindings keep connections attached when a component moves.
    if p['fromId']!='reader':base['startBinding']={'elementId':p['fromId'],'focus':0,'gap':0,'fixedPoint':None}
    base['endBinding']={'elementId':p['toId'],'focus':0,'gap':0,'fixedPoint':None}
  elements.append(base)
 byid={e['id']:e for e in elements}
 for e in elements:
  if e['type']=='arrow':
   for field in ['startBinding','endBinding']:
    b=e.get(field)
    if b and b['elementId'] in byid:byid[b['elementId']]['boundElements'].append({'id':e['id'],'type':'arrow'})
 return {'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':elements,'appState':{'viewBackgroundColor':C['canvas'],'gridSize':None,'currentItemFontFamily':2,'currentItemRoughness':0},'files':{}}
scene=excalidraw(primitives)
(OUT/'document-reader.excalidraw').write_text(json.dumps(scene,indent=2)+'\n')
# Second direction: column-first layered architecture, kept as an exploration.
original_prims=primitives
primitives=[]
rect('b-bg',0,0,W,H,C['canvas'],r=0)
text('b-eyebrow',45,48,'DOCUMENT READER  /  ARCHITECTURE',14,C['muted'])
text('b-title',45,98,model['title'],38,C['ink'])
positions={'reader':(70,160),'web':(350,160),'google':(970,160),'api':(665,330),'postgres':(70,510),'original':(350,510),'queue':(665,510),'worker':(970,510),'index':(970,740),'llm':(665,860),'sources':(350,860)}
for e in edges:
 a=next(n for n in nodes if n['id']==e['from']);b=next(n for n in nodes if n['id']==e['to'])
 ax,ay=positions[a['id']];bx,by=positions[b['id']]
 if ay==by: pts=[[ax+210,ay+50],[bx,by+50]] if ax<bx else [[ax,ay+65],[bx+210,by+65]]
 else:pts=[[ax+105,ay+100],[ax+105,(ay+by+100)/2],[bx+105,(ay+by+100)/2],[bx+105,by]]
 line('b-'+e['id'],pts,C[e['role']],2,arrow=True,both=e.get('both',False),fromId=e['from'],toId=e['to'])
for n in nodes:
 x,y=positions[n['id']];fill=C['ink'] if n['kind']=='app' else C['white']
 rect('b-'+n['id'],x,y,210,100,fill,C['line'])
 text('b-'+n['id']+'-t',x+18,y+32,n['label'],22,C['white'] if n['kind']=='app' else C['ink'])
 for j,v in enumerate(n['detail'][:2]):text('b-'+n['id']+str(j),x+18,y+58+j*20,v,15,'#d4e6df' if n['kind']=='app' else C['muted'])
(TMP/'composition-b.svg').write_text(svg_from(primitives)+'\n')
primitives=original_prims
# Preview: static SVG, bounded path highlighting, readable mobile walk-through.
walkthrough={
 'all':[
 ('Reader → Web app','Sign in with Google, upload PDFs, search the library, and ask about a selected document.'),
 ('Web app ⇄ API','The API is the single entry point for document operations and results.'),
 ('API → PostgreSQL + object storage','Save metadata in PostgreSQL. Keep the original PDF in object storage.'),
 ('Job queue → Worker → Search index','Queue parsing, read the original PDF, and index extracted passages with document IDs and page numbers.'),
 ('API ⇄ Search index → API ⇄ LLM','Retrieve matching passages from the selected document and send the question with those passages to the LLM.'),
 ('Answer → Source pages','Return an answer with links that open the quoted pages in the original PDF.')],
 'upload':[
 ('1 · Reader → Web app → API','Sign in with Google, then upload a PDF.'),
 ('2 · PostgreSQL + object storage','The API stores document metadata and the original PDF. The pages stay intact.'),
 ('3 · API → Job queue → Worker','The API queues parsing. The worker consumes the job and reads the original PDF.'),
 ('4 · Worker → Search index','Extract text by page and index passages with their document ID and source page number.')],
 'ask':[
 ('1 · Reader → Web app → API','Search the library, or select a PDF and ask a question.'),
 ('2 · API ⇄ Search index','Find matching passages. Scope questions to the selected document.'),
 ('3 · API ⇄ LLM','Send the question and matching passages. Receive an answer with source-page links.'),
 ('4 · Answer → Original source pages','Citations retain the document ID and page number, so readers can open the quoted page in the original PDF.')]}
body='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Document Reader · Architecture</title><style>
*{box-sizing:border-box}html,body{margin:0;color:#183a3b;background:#f8f7f3;font-family:Arial,Helvetica,sans-serif}body{min-height:100vh;font-size:.9375rem;line-height:1.5}button,a{font:inherit}button{cursor:pointer}a{color:inherit}header{min-height:68px;display:flex;align-items:center;gap:20px;justify-content:space-between;padding:12px 24px;border-bottom:1px solid #ccd4cd;background:#fff}h1{font-size:1.125rem;line-height:1.25;margin:0;white-space:nowrap}.downloads{display:flex;align-items:center;gap:8px}.downloads a{padding:9px 13px;border:1px solid #aabbb2;border-radius:7px;text-decoration:none;white-space:nowrap}.downloads a:first-child{background:#183a3b;color:#fff;border-color:#183a3b}.tools{display:flex;align-items:center;gap:12px}.paths{display:flex;border:1px solid #aabbb2;border-radius:8px;padding:3px;gap:2px}.paths button{background:transparent;border:0;color:#526661;border-radius:5px;padding:7px 11px;white-space:nowrap}.paths button[aria-pressed=true]{color:#fff;background:#183a3b}.paths button[data-path=upload][aria-pressed=true]{background:#286f61}.paths button[data-path=ask][aria-pressed=true]{background:#77529b}.fit{border:1px solid #aabbb2;background:#fff;border-radius:7px;min-width:46px;padding:9px 12px;color:#183a3b}button:focus-visible,a:focus-visible{outline:3px solid #9b681d;outline-offset:3px}.canvas{height:calc(100vh - 69px);overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:16px}.canvas svg{width:min(calc((100vh - 101px)*1.25714),100%);height:auto;flex:none}.canvas.actual{display:block}.canvas.actual svg{width:1320px;max-width:none}.canvas [data-flows]{transition:opacity .18s}.canvas .muted{opacity:.16}.mobile{display:none}#status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}@media(prefers-reduced-motion:reduce){.canvas [data-flows]{transition:none}}@media(max-width:1100px){header{gap:10px;padding:10px 16px}h1{font-size:16px}.tools{gap:8px}.paths button{padding:7px 8px}.downloads a{padding:9px 10px}}@media(max-width:760px){header{display:flex;flex-wrap:wrap;gap:10px;padding:12px 16px}h1{font-size:1.125rem;white-space:normal;flex:1 1 auto}.downloads{gap:6px}.downloads a{font-size:.8125rem;padding:8px}.tools{order:3;width:100%;justify-content:space-between;gap:8px}.paths{flex:1;justify-content:space-between}.paths button{padding:7px 10px;flex:1;white-space:normal}.fit{display:none}.canvas{display:none}.mobile{display:block;padding:23px 20px 30px}.mobile h2{font-size:1.8125rem;line-height:1.15;letter-spacing:-.6px;margin:0 0 28px}.mobile ol{list-style:none;margin:0;padding:0}.mobile li{position:relative;border-left:2px solid #c8d6cc;padding:0 0 26px 23px;margin-left:7px}.mobile li:last-child{border-left-color:transparent}.mobile li:before{content:"";position:absolute;left:-6px;top:4px;width:10px;height:10px;border-radius:50%;background:#286f61}.mobile strong{display:block;font-size:1.125rem;line-height:1.35;margin-bottom:7px}.mobile p{font-size:1rem;line-height:1.55;color:#526661;margin:0}.mobile .open-svg{display:inline-block;min-height:44px;margin-top:6px;padding:10px 0;text-underline-offset:4px}}@media(min-width:761px) and (max-height:650px){.canvas{height:auto}.canvas svg{width:100%;max-width:1320px}}
@media(max-width:760px){header{display:flex;flex-wrap:wrap}.downloads{flex-wrap:wrap;max-width:100%}.tools{min-width:0}.paths{min-width:0;flex-wrap:wrap}.paths button{flex:1 1 100px}.mobile strong{overflow-wrap:break-word}}</style></head><body>
<header><h1>Document Reader</h1><div class="tools"><div class="paths" role="group" aria-label="Show architecture path"><button data-path="all" aria-pressed="true">Overview</button><button data-path="upload" aria-pressed="false">Upload PDF</button><button data-path="ask" aria-pressed="false">Ask a question</button></div><button class="fit" id="size" aria-label="Show diagram at actual size">100%</button></div><nav class="downloads" aria-label="Download diagram"><a href="document-reader.excalidraw" download aria-label="Download Excalidraw">Excalidraw</a><a href="document-reader.svg" download>SVG</a></nav></header>
<main><section class="canvas" aria-label="Architecture diagram">__SVG__</section><section class="mobile" aria-label="Architecture reading view"><h2>From PDF to<br>cited answer</h2><ol id="walkthrough"></ol><a class="open-svg" href="document-reader.svg">Open full diagram ↗</a></section></main><div id="status" aria-live="polite"></div><script>
const walkthrough=__WALKTHROUGH__;
const buttons=[...document.querySelectorAll('[data-path]')];
function showPath(path){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.path===path)));document.querySelectorAll('.canvas [data-flows]').forEach(el=>el.classList.toggle('muted',path!=='all'&&!el.dataset.flows.split(',').includes(path)));document.querySelector('#walkthrough').replaceChildren(...walkthrough[path].map(([title,copy])=>{const li=document.createElement('li');const strong=document.createElement('strong');strong.textContent=title;const p=document.createElement('p');p.textContent=copy;li.append(strong,p);return li}));document.querySelector('#status').textContent=path==='all'?'Full architecture shown':path==='upload'?'Upload and parsing path shown':'Search and answer path shown';}
buttons.forEach(b=>b.addEventListener('click',()=>showPath(b.dataset.path)));
document.querySelector('#size').addEventListener('click',()=>{const canvas=document.querySelector('.canvas');const actual=canvas.classList.toggle('actual');const btn=document.querySelector('#size');btn.textContent=actual?'Fit':'100%';btn.setAttribute('aria-label',actual?'Fit diagram to view':'Show diagram at actual size');canvas.scrollTo({top:0,left:0});});
showPath('all');
</script></body></html>'''
(OUT/'index.html').write_text(body.replace('__SVG__',svg).replace('__WALKTHROUGH__',json.dumps(walkthrough)))
(TMP/'compositions.html').write_text('<!doctype html><html><meta charset="utf-8"><title>Composition comparison</title><style>body{margin:0;background:#e4e6df;font-family:Arial}section{width:1320px;margin:0 auto 40px}h1{font-size:20px;padding:16px}img{display:block;width:1320px}figure{display:flex;gap:24px;margin:0;padding:24px}figure img{width:500px;height:auto}</style><section><h1>A · Shared API, separated ingestion and question channels</h1><img src="composition-a.svg"></section><section><h1>B · Layered services, downstream stores and sources</h1><img src="composition-b.svg"></section><figure><img src="composition-a.svg"><img src="composition-b.svg"></figure></html>')
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
(OUT/'implementation-notes.md').write_text(f'''# Document Reader architecture

## Brief
A reader or developer needs to understand how a PDF becomes searchable and how a question returns to its source pages. The first action is to follow the upload or question path; the completed result is an editable architecture sheet, README SVG, and browser preview. Desktop overview and a readable phone walkthrough preserve Google sign-in, one API, PostgreSQL metadata, the original PDF, background parsing, source-aware retrieval, the LLM, and citations.

## Visual thesis
One shared API anchors the diagram. Separate teal ingestion and violet question channels make the original PDF and quoted source pages recognizable. A warm paper canvas, ink application nodes, and paired paper symbols give the architecture a reading-oriented identity.

## Reference
The official C4 container example was inspected at https://c4model.com/diagrams/container (image: https://c4model.com/images/examples/Containers.png). Craft standard: explicit component responsibilities and a meaningful system boundary. Task advantage sought here: large labels and a visible original-PDF / source-page relationship. Reference observation is retained in ../temporary/reference-observation.json; its screenshot is only development evidence.

## Composition alternatives
Two same-content, same-size SVG directions are retained in ../temporary/composition-a.svg and composition-b.svg. A reserves separate edge channels around one API; B stacks service layers. Final visual inspection and choice are recorded below after browser review.

## Deliverables
- document-reader.excalidraw: native editable rectangles, text, paper symbols, and bound connectors.
- document-reader.svg: standalone SVG with selectable text, title, description, and included background.
- index.html: static browser preview; path selection, actual-size/Fit, downloads, and phone walkthrough.
- architecture.json: semantic nodes and edges plus layout coordinates.
- build-diagram.py: deterministic renderer for the delivered model and views.

## Source meaning
The API stores metadata separately from the original PDF, then enqueues parsing. The worker reads that PDF and adds page-aware passages to the search index. The API retrieves matches; question retrieval is scoped to the selected document. The API exchanges the question and matching passages with the LLM, then returns an answer with source-page links. Citations carry the document ID and page number to the original PDF. The LLM has no direct access arrow to storage or the index.

## Timing
- Work started: 2026-12-05T00:43:32Z.
- First complete file set generated: 2026-12-05T00:53:08.184443+00:00 (9 minutes 36 seconds after start).\n- Most recent render: {stamp}.
- First inspected output completed: pending actual browser verification.
''')
print(json.dumps({'generated_at':stamp,'files':[str(OUT/f) for f in ['document-reader.excalidraw','document-reader.svg','index.html','architecture.json']],'elements':len(scene['elements']),'nodes':len(nodes),'edges':len(edges)},indent=2))
