from pathlib import Path
import json, html, datetime, math
ROOT=Path('docs/studies/editable-diagram/refinement-3')
OUT=ROOT/'output'; TMP=Path('evidence/v08/editable-diagram-refinement-3/prototypes')
OUT.mkdir(parents=True,exist_ok=True); TMP.mkdir(parents=True,exist_ok=True)
W,H=1000,1180
metrics_path=OUT/'native-text-metrics.json'
text_metrics=json.loads(metrics_path.read_text()) if metrics_path.exists() else {}
C={'canvas':'#f8f7f3','ink':'#183a3b','text':'#243c3a','muted':'#526661','boundary':'#eeeee7','line':'#ccd4cd','white':'#ffffff','upload':'#286f61','ask':'#77529b','askbg':'#f0eaf7','uploadbg':'#e7f0e9','neutral':'#536964'}
nodes=[
 {'id':'reader','component':'reader','label':'Reader','kind':'person','detail':[],'flows':['upload','ask'],'x':40,'y':110,'w':200,'h':90},
 {'id':'web','component':'web','label':'Web app','kind':'app','detail':['Upload · search · ask'],'flows':['upload','ask'],'x':370,'y':110,'w':250,'h':90},
 {'id':'google','component':'google','label':'Google','kind':'external','detail':['Sign-in provider'],'flows':['upload','ask'],'x':750,'y':110,'w':210,'h':90},
 {'id':'api','component':'api','label':'API','kind':'app','detail':['Document ops'],'flows':['upload'],'x':40,'y':330,'w':200,'h':90},
 {'id':'original','component':'original','label':'Object storage','kind':'document','detail':['Original PDF'],'flows':['upload','ask'],'x':370,'y':330,'w':250,'h':90},
 {'id':'postgres','component':'postgres','label':'PostgreSQL','kind':'store','detail':['PDF metadata'],'flows':['upload'],'x':750,'y':330,'w':210,'h':90},
 {'id':'queue','component':'queue','label':'Job queue','kind':'service','detail':['Parsing jobs'],'flows':['upload'],'x':40,'y':540,'w':200,'h':80},
 {'id':'worker','component':'worker','label':'Worker','kind':'service','detail':['Extract PDF text'],'flows':['upload'],'x':370,'y':540,'w':250,'h':80},
 {'id':'index','component':'index','label':'Search index','kind':'store','detail':['Page passages'],'flows':['upload'],'x':750,'y':540,'w':210,'h':80},
 {'id':'api-ask','component':'api','label':'API','kind':'app','detail':['Selected PDF'],'flows':['ask'],'x':40,'y':770,'w':200,'h':120},
 {'id':'llm','component':'llm','label':'LLM','kind':'external','detail':['External model'],'flows':['ask'],'x':750,'y':770,'w':210,'h':120},
 {'id':'index-ask','component':'index','label':'Search index','kind':'store','detail':['Page passages'],'flows':['ask'],'x':40,'y':1030,'w':200,'h':90},
 {'id':'web-answer','component':'web','label':'Web app','kind':'app','detail':['Answer + citations'],'flows':['ask'],'x':370,'y':1030,'w':250,'h':90},
 {'id':'sources','component':'sources','dataSource':'original','label':'PDF pages','kind':'artifact','detail':['Original PDF'],'flows':['ask'],'x':750,'y':1030,'w':210,'h':90}
]
edges=[
 {'id':'use','from':'reader','to':'web','label':['Use'],'points':[[240,155],[370,155]],'flows':['upload','ask'],'role':'neutral'},
 {'id':'auth','from':'web','to':'google','label':['Sign in'],'points':[[620,155],[750,155]],'flows':['upload','ask'],'role':'neutral','both':True},
 {'id':'requests','from':'web','to':'api','label':['Requests'],'points':[[495,200],[495,240],[350,240],[10,240],[10,375],[40,375]],'flows':['upload'],'role':'neutral'},
 {'id':'metadata','from':'api','to':'postgres','label':['Save metadata'],'points':[[140,330],[140,305],[855,305],[855,330]],'flows':['upload'],'role':'upload'},
 {'id':'store','from':'api','to':'original','label':['Save PDF'],'points':[[240,375],[370,375]],'flows':['upload'],'role':'upload'},
 {'id':'enqueue','from':'api','to':'queue','label':['Enqueue'],'points':[[140,420],[140,540]],'flows':['upload'],'role':'upload'},
 {'id':'consume','from':'queue','to':'worker','label':['Consume'],'points':[[240,580],[370,580]],'flows':['upload'],'role':'upload'},
 {'id':'read','from':'original','to':'worker','label':['Read PDF'],'points':[[495,420],[495,540]],'flows':['upload'],'role':'upload'},
 {'id':'indexing','from':'worker','to':'index','label':['Index','pages'],'points':[[620,580],[750,580]],'flows':['upload'],'role':'upload'},
 {'id':'retrieve','from':'api-ask','to':'index-ask','label':['Retrieve','passages'],'points':[[105,890],[105,1030]],'flows':['ask'],'role':'ask','both':True},
 {'id':'question','from':'api-ask','to':'llm','label':['Question + passages'],'points':[[240,805],[750,805]],'flows':['ask'],'role':'ask'},
 {'id':'answer','from':'llm','to':'api-ask','label':['Answer + citations'],'points':[[750,865],[240,865]],'flows':['ask'],'role':'ask'},
 {'id':'deliver','from':'api-ask','to':'web-answer','label':['Answer + links'],'points':[[190,890],[190,965],[495,965],[495,1030]],'flows':['ask'],'role':'ask'},
 {'id':'open-source','from':'web-answer','to':'sources','label':['Open page'],'points':[[620,1075],[750,1075]],'flows':['ask'],'role':'ask'}
]
model={'title':'From PDF to cited answer','description':'A document-reading app with two views of the same services. Readers sign in with Google, upload PDFs, search the library and ask about a selected document. Ingestion stores metadata and the original PDF, then queues extraction and indexes page passages. Questions retrieve those passages through the API; the LLM returns citations through the API to the web app. Citations open the original PDF at its source page.','nodes':nodes,'edges':edges,'groups':[{'id':'ingestion','label':'Upload & parse','members':['api','postgres','original','queue','worker','index']},{'id':'answering','label':'Ask & cite','members':['api-ask','index-ask','llm','web-answer','sources']}],'canvas':{'width':W,'height':H},'viewNote':'API, web app and search index are repeated in the question view; each instance identifies the same component.','legend':{'upload':'Upload & parse','ask':'Ask & cite','neutral':'Reader, identity and API traffic'}}
(OUT/'architecture.json').write_text(json.dumps(model,indent=2)+'\n')
primitives=[]
def add(type,id,**kw):primitives.append({'type':type,'id':id,**kw})
def rect(id,x,y,w,h,fill,stroke=None,r=12,**kw):add('rectangle',id,x=x,y=y,w=w,h=h,fill=fill,stroke=stroke or 'transparent',r=r,**kw)
def line(id,pts,color,width=2,**kw):add('line',id,points=pts,color=color,width=width,**kw)
def text(id,x,y,value,size=22,color=None,**kw):add('text',id,x=x,y=y,text=value,size=size,color=color or C['text'],**kw)
rect('canvas',0,0,W,H,C['canvas'],r=0,locked=True)
text('title',40,58,model['title'],34,C['ink'])
line('header-line',[[40,80],[960,80]],C['line'],1)
rect('ingestion-panel',20,260,960,395,C['uploadbg'],C['line'],16,locked=True,flows=['upload'])
text('ingest-step',40,292,'01   Upload & parse',26,C['upload'],flows=['upload'])
rect('answer-panel',20,690,960,450,C['askbg'],C['line'],16,locked=True,flows=['ask'])
text('answer-step',40,728,'02   Ask & cite · same API, web app & index',26,C['ask'],flows=['ask'])
for e in edges:
 line(e['id'],e['points'],C[e['role']],2.3,arrow=True,both=e.get('both',False),fromId=e['from'],toId=e['to'],flows=e['flows'])
 label='\n'.join(e['label']); lid=e['id']+'-label'; size=22
 mid=len(e['points'])//2
 a,b=(e['points'][mid-1],e['points'][mid]) if len(e['points'])%2==0 else (e['points'][mid],e['points'][mid])
 cx,cy=(a[0]+b[0])/2,(a[1]+b[1])/2
 tw=text_metrics.get(lid,max(len(v) for v in e['label'])*size*.55)
 th=len(e['label'])*size*1.25
 text(lid,cx-tw/2,cy-th/2+size,label,size,C[e['role']],flows=e['flows'],edgeLabel=True,containerId=e['id'],textWidth=tw)
for n in nodes:
 x,y,w,h=n['x'],n['y'],n['w'],n['h'];gid='g-'+n['id'];flows=n['flows']
 if n['kind']=='person':
  rect('reader',x,y,w,h,'transparent',r=0,group=gid,flows=flows)
  add('ellipse','reader-head',x=x+18,y=y+18,w=25,h=25,fill=C['canvas'],stroke=C['neutral'],group=gid,flows=flows)
  line('reader-shoulders',[[x+7,y+65],[x+7,y+57],[x+14,y+47],[x+48,y+47],[x+55,y+57],[x+55,y+65]],C['neutral'],1.8,group=gid,flows=flows)
  text('reader-label',x+72,y+53,'Reader',26,C['ink'],group=gid,flows=flows)
  continue
 fill=C['ink'] if n['kind']=='app' else C['white']
 stroke=C['ink'] if n['kind']=='app' else C['ask'] if n['id']=='llm' else C['upload'] if n['kind'] in ['document','artifact'] else C['line']
 rect(n['id'],x,y,w,h,fill,stroke,10,group=gid,flows=flows)
 fg=C['white'] if n['kind']=='app' else C['ink']
 muted='#d4e6df' if n['kind']=='app' else C['muted']
 text(n['id']+'-title',x+16,y+34,n['label'],26,fg,group=gid,flows=flows)
 for i,d in enumerate(n['detail']):
  text(n['id']+'-detail-'+str(i),x+16,y+65+i*27,d,22,muted,group=gid,flows=flows)
text('footer-text',40,1167,'Citations keep the document ID and original page number.',20,C['muted'])
