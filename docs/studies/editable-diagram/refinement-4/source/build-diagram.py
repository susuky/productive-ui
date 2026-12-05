from pathlib import Path
exec(Path(__file__).with_name('composition.py').read_text())
def attrs(p):
 return (' data-flows="'+','.join(p.get('flows',[]))+'"' if p.get('flows') else '') + (' data-edge-label="true"' if p.get('edgeLabel') else '')
def svg_from(prims,width=W,height=H,title=model['title']):
 parts=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="diagram-title diagram-description">',f'<title id="diagram-title">{html.escape(title)}</title><desc id="diagram-description">{html.escape(model["description"])}</desc>','<defs>']
 for role in ['neutral','upload','ask']:
  parts.append(f'<marker id="arrow-{role}" markerWidth="10" markerHeight="10" refX="8.5" refY="5" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M1 1 L8.5 5 L1 9" fill="none" stroke="{C[role]}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></marker>')
 for label in [v for v in prims if v.get('edgeLabel')]:
  tw=label['textWidth'];th=len(label['text'].split('\n'))*label['size']*1.25
  parts.append(f'<mask id="label-mask-{label["containerId"]}" maskUnits="userSpaceOnUse" x="0" y="0" width="{width}" height="{height}"><rect x="0" y="0" width="{width}" height="{height}" fill="white"/><rect x="{label["x"]-4}" y="{label["y"]-label["size"]-3}" width="{tw+8}" height="{th+6}" fill="black"/></mask>')
 parts.append('</defs><g font-family="Arial, Helvetica, sans-serif">')
 for p in prims:
  at=attrs(p); pid=html.escape(p['id'])
  if p['type'] in ['rectangle','ellipse']:
   if p['type']=='rectangle':
    parts.append(f'<rect id="{pid}" x="{p["x"]}" y="{p["y"]}" width="{p["w"]}" height="{p["h"]}" rx="{p["r"]}" fill="{p["fill"]}" stroke="{p["stroke"]}" stroke-width="1.3"{at}/>')
   else:parts.append(f'<ellipse id="{pid}" cx="{p["x"]+p["w"]/2}" cy="{p["y"]+p["h"]/2}" rx="{p["w"]/2}" ry="{p["h"]/2}" fill="{p["fill"]}" stroke="{p["stroke"]}" stroke-width="1.5"{at}/>')
  elif p['type']=='text':
   lines=p['text'].split('\n')
   spans=''.join(f'<tspan x="{p["x"]}" dy="{0 if j==0 else p["size"]*1.25}">{html.escape(line)}</tspan>' for j,line in enumerate(lines))
   parts.append(f'<text id="{pid}" x="{p["x"]}" y="{p["y"]}" font-size="{p["size"]}" fill="{p["color"]}" letter-spacing="{p.get("spacing",0)}"{at}>{spans}</text>')
  else:
   points=' '.join(f'{x},{y}' for x,y in p['points'])
   marker=''
   if p.get('arrow'):
    role=next(k for k in ['neutral','upload','ask'] if C[k]==p['color'])
    marker=f' marker-end="url(#arrow-{role})"'+(f' marker-start="url(#arrow-{role})"' if p.get('both') else '')
   labelMask=f' mask="url(#label-mask-{pid})"' if p.get('arrow') else ''
   parts.append(f'<polyline id="{pid}" points="{points}" fill="none" stroke="{p["color"]}" stroke-width="{p["width"]}" stroke-linejoin="round" stroke-linecap="round"{marker}{labelMask}{at}/>')
 parts.append('</g></svg>')
 return '\n'.join(parts)
svg=svg_from(primitives)
layout_script=Path(__file__).with_name('responsive-diagram.js').read_text().replace('__MODEL__',json.dumps(model))
(OUT/'responsive-diagram.js').write_text(layout_script)
svg_export=svg.removesuffix('</svg>')+'<script type="application/ecmascript"><![CDATA['+layout_script+']]></script></svg>'
(OUT/'document-reader.svg').write_text(svg_export+'\n')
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
   base.update(x=p['x'],y=p['y']-p['size'],width=text_metrics.get(p['id'],max(10,max(len(v) for v in p['text'].split('\n'))*p['size']*.55)),height=p['size']*1.25*len(p['text'].split('\n')),fontSize=p['size'],fontFamily=2,text=p['text'],originalText=p['text'],textAlign='left',verticalAlign='top',containerId=p.get('containerId'),autoResize=True,lineHeight=1.25,baseline=p['size'])
  else:
   xs=[v[0] for v in p['points']];ys=[v[1] for v in p['points']];x,y=xs[0],ys[0]
   base.update(x=x,y=y,width=max(xs)-min(xs),height=max(ys)-min(ys),points=[[a-x,b-y] for a,b in p['points']],lastCommittedPoint=None,startBinding=None,endBinding=None,startArrowhead='arrow' if p.get('both') else None,endArrowhead='arrow' if p.get('arrow') else None)
   if p.get('arrow'):
    # Native bindings keep connections attached when a component moves.
    base['startBinding']={'elementId':p['fromId'],'focus':0,'gap':0,'fixedPoint':None}
    base['endBinding']={'elementId':p['toId'],'focus':0,'gap':0,'fixedPoint':None}
  elements.append(base)
 byid={e['id']:e for e in elements}
 for e in elements:
  if e['type']=='text' and e.get('containerId'):
   byid[e['containerId']]['boundElements'].append({'id':e['id'],'type':'text'})
  if e['type']=='arrow':
   for field in ['startBinding','endBinding']:
    b=e.get(field)
    if b and b['elementId'] in byid:byid[b['elementId']]['boundElements'].append({'id':e['id'],'type':'arrow'})
 return {'type':'excalidraw','version':2,'source':'https://excalidraw.com','elements':elements,'appState':{'viewBackgroundColor':C['canvas'],'gridSize':None,'currentItemFontFamily':2,'currentItemRoughness':0},'files':{}}
scene=excalidraw(primitives)
# Native files open at the editor's current zoom. Keep the complete scene at
# a readable 100% scale inside a normal 1440 x 900 editor, independent of camera hints.
native_scale=0.65
for element in scene['elements']:
 for key in ['x','y','width','height','fontSize','baseline','strokeWidth']:
  if key in element: element[key]*=native_scale
 if 'points' in element:
  element['points']=[[x*native_scale,y*native_scale] for x,y in element['points']]
(OUT/'document-reader.excalidraw').write_text(json.dumps(scene,indent=2)+'\n')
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
*{box-sizing:border-box}html,body{margin:0;color:#183a3b;background:#f8f7f3;font-family:Arial,Helvetica,sans-serif}body{min-height:100vh;font-size:.9375rem;line-height:1.5}button,a{font:inherit}button{cursor:pointer}a{color:inherit}header{min-height:68px;display:flex;align-items:center;gap:20px;justify-content:space-between;padding:12px 24px;border-bottom:1px solid #ccd4cd;background:#fff}h1{font-size:1.125rem;line-height:1.25;margin:0;white-space:nowrap}.downloads{display:flex;align-items:center;gap:8px}.downloads a{padding:9px 13px;border:1px solid #aabbb2;border-radius:7px;text-decoration:none;white-space:nowrap}.tools{display:flex;align-items:center;gap:12px}.paths{display:flex;border:1px solid #aabbb2;border-radius:8px;padding:3px;gap:2px}.paths button{background:transparent;border:0;color:#526661;border-radius:5px;padding:7px 11px;white-space:nowrap}.paths button[aria-pressed=true]{color:#fff;background:#183a3b}.paths button[data-path=upload][aria-pressed=true]{background:#286f61}.paths button[data-path=ask][aria-pressed=true]{background:#77529b}.fit{border:1px solid #aabbb2;background:#fff;border-radius:7px;min-width:46px;padding:9px 12px;color:#183a3b}button:focus-visible,a:focus-visible{outline:3px solid #9b681d;outline-offset:3px}.canvas{height:calc(100vh - 69px);overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:16px}.canvas svg{width:min(calc((100vh - 101px)*0.847457627),100%);height:auto;flex:none}.canvas.actual{display:block}.canvas.actual svg{width:1000px;max-width:none}.canvas [data-flows]{transition:opacity .18s}.canvas .muted{opacity:.16}.mobile{display:none}#status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}@media(prefers-reduced-motion:reduce){.canvas [data-flows]{transition:none}}@media(max-width:1100px){header{gap:10px;padding:10px 16px}h1{font-size:16px}.tools{gap:8px}.paths button{padding:7px 8px}.downloads a{padding:9px 10px}}@media(max-width:760px){header{display:flex;flex-wrap:wrap;gap:10px;padding:12px 16px}h1{font-size:1.125rem;white-space:normal;flex:1 1 auto}.downloads{gap:6px}.downloads a{font-size:.8125rem;padding:8px}.tools{order:3;width:100%;justify-content:space-between;gap:8px}.paths{flex:1;justify-content:space-between}.paths button{padding:7px 10px;flex:1;white-space:normal}.fit{display:none}.canvas{display:none}.mobile{display:block;padding:23px 20px 30px}.mobile h2{font-size:1.8125rem;line-height:1.15;letter-spacing:-.6px;margin:0 0 28px}.mobile ol{list-style:none;margin:0;padding:0}.mobile li{position:relative;border-left:2px solid #c8d6cc;padding:0 0 26px 23px;margin-left:7px}.mobile li:last-child{border-left-color:transparent}.mobile li:before{content:"";position:absolute;left:-6px;top:4px;width:10px;height:10px;border-radius:50%;background:#286f61}.mobile strong{display:block;font-size:1.125rem;line-height:1.35;margin-bottom:7px}.mobile p{font-size:1rem;line-height:1.55;color:#526661;margin:0}.mobile .open-svg{display:inline-block;min-height:44px;margin-top:6px;padding:10px 0;text-underline-offset:4px}}@media(min-width:761px) and (max-height:650px){.canvas{height:auto}.canvas svg{width:100%;max-width:1000px}}
@media(max-width:760px){header{display:flex;flex-wrap:wrap}.downloads{flex-wrap:wrap;max-width:100%}.tools{min-width:0}.paths{min-width:0;flex-wrap:wrap}.paths button{flex:1 1 100px}.mobile strong{overflow-wrap:break-word}}
.native-menu{position:relative;max-width:100%}.native-menu summary{list-style:none;display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 13px;border:1px solid #183a3b;border-radius:7px;background:#183a3b;color:#fff;cursor:pointer;overflow-wrap:anywhere}.native-menu summary::-webkit-details-marker{display:none}.native-menu summary svg{flex:none}.native-menu summary:focus-visible{outline:3px solid #9b681d;outline-offset:3px}.native-menu[open] summary svg{transform:rotate(180deg)}.native-actions{position:absolute;right:0;top:calc(100% + 6px);z-index:20;display:flex;flex-direction:column;width:max-content;min-width:180px;max-width:calc(100vw - 32px);padding:5px;background:white;border:1px solid #aabbb2;border-radius:8px;box-shadow:0 8px 24px #183a3b24}.downloads .native-actions a{display:flex;align-items:center;min-height:44px;padding:9px 12px;border:0;border-radius:4px;white-space:normal}.native-actions a:hover,.native-actions a:focus-visible{background:#e7f0e9}.downloads{min-width:0}.downloads>a{min-height:44px;display:flex;align-items:center}@media(max-width:760px){.native-menu summary{font-size:.8125rem;padding:8px}.native-actions{left:0;right:auto}.downloads .native-actions a{font-size:.9375rem}}
@media(min-width:761px){header{flex-wrap:wrap}.canvas{height:calc(100dvh - var(--header-height,69px));display:block;padding:20px 24px;overflow:auto;overflow-anchor:none}.canvas svg,.canvas.actual svg{display:block;width:auto;height:auto;max-width:none;margin:0 auto}}</style></head><body>
<header><h1>Document Reader</h1><div class="tools"><div class="paths" role="group" aria-label="Show architecture path"><button data-path="all" aria-pressed="true">Overview</button><button data-path="upload" aria-pressed="false">Upload PDF</button><button data-path="ask" aria-pressed="false">Ask a question</button></div><button class="fit" id="size" aria-label="Use compact diagram width">Compact</button></div><nav class="downloads" aria-label="Download diagram"><details class="native-menu"><summary>Excalidraw <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="native-actions"><a href="document-reader.excalidraw" download aria-label="Download Excalidraw">Download file</a><a href="https://excalidraw.com/" target="_blank" rel="noopener">Open editor ↗</a></div></details><a href="document-reader.svg" download>SVG</a></nav></header>
<main><section class="canvas" aria-label="Architecture diagram">__SVG__</section><section class="mobile" aria-label="Architecture reading view"><h2>From PDF to<br>cited answer</h2><ol id="walkthrough"></ol><a class="open-svg" href="document-reader.svg">Open full diagram ↗</a></section></main><div id="status" aria-live="polite"></div><script>
const walkthrough=__WALKTHROUGH__;
const buttons=[...document.querySelectorAll('[data-path]')];
function showPath(path){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.path===path)));document.querySelectorAll('.canvas [data-flows]').forEach(el=>el.classList.toggle('muted',path!=='all'&&!el.dataset.flows.split(',').includes(path)));document.querySelector('#walkthrough').replaceChildren(...walkthrough[path].map(([title,copy])=>{const li=document.createElement('li');const strong=document.createElement('strong');strong.textContent=title;const p=document.createElement('p');p.textContent=copy;li.append(strong,p);return li}));document.querySelector('#status').textContent=path==='all'?'Full architecture shown':path==='upload'?'Upload and parsing path shown':'Search and answer path shown';}
buttons.forEach(b=>b.addEventListener('click',()=>showPath(b.dataset.path)));
document.querySelector('#size').addEventListener('click',()=>{const canvas=document.querySelector('.canvas');const actual=canvas.classList.toggle('actual');const btn=document.querySelector('#size');btn.textContent=actual?'Fit width':'Compact';btn.setAttribute('aria-label',actual?'Use available diagram width':'Use compact diagram width');window.dispatchEvent(new Event('diagramlayoutchange'));canvas.scrollTo({top:0,left:0});});

const nativeMenu=document.querySelector('.native-menu');
document.addEventListener('click',event=>{if(!nativeMenu.contains(event.target))nativeMenu.open=false});
nativeMenu.addEventListener('keydown',event=>{if(event.key==='Escape'){nativeMenu.open=false;nativeMenu.querySelector('summary').focus()}});

showPath('all');
</script><script src="responsive-diagram.js"></script></body></html>'''
(OUT/'index.html').write_text(body.replace('__SVG__',svg).replace('__WALKTHROUGH__',json.dumps(walkthrough)))

print(json.dumps({'elements':len(scene['elements']),'nodes':len(nodes),'arrows':len(edges),'bound_arrow_labels':sum(e['type']=='text' and bool(e.get('containerId')) for e in scene['elements'])}))
