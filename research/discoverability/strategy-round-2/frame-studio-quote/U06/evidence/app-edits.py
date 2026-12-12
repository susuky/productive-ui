from pathlib import Path
import json, re,base64
s=Path('site/productive-ui/studies/frame-studio')
d=s/'quote'
d.mkdir(exist_ok=True)
asset=s/'assets/mountain.svg'
job=dict(id='pine-ridge-30x40',code='P-3040',title='Pine Ridge',customer='Avery Lin',phone='',width='30',height='40',frame='wood',glass='standard',due='2027-03-14',status='waiting',notes='Keep the signed lower edge visible.',photo=dict(name=asset.name,type='image/svg+xml',size=asset.stat().st_size,data='data:image/svg+xml;base64,'+base64.b64encode(asset.read_bytes()).decode()),sample=False,createdAt='2026-12-12T00:00:00.000Z',updatedAt='2026-12-12T00:00:00.000Z')
(d/'pine-ridge.json').write_text(json.dumps(dict(format='frame-studio',version=1,records=[job],drafts=[]),indent=2))
a=(s/'app.js').read_text()
a=a.replace("function newJob(){","function newJob(example=null){").replace("drafts.set(id,r);settings.filter","if(example)Object.assign(r,example,{id,code:r.code,createdAt:r.createdAt,updatedAt:r.updatedAt});drafts.set(id,r);settings.filter").replace("$('#new-job').onclick=newJob","$('#new-job').onclick=()=>newJob()")
a=a.replace("$('#title').focus();}","if(!example)$('#title').focus();else $('#width').focus({preventScroll:true});}")
a=a.replace('<button id="quote-download">','<button id="export-job" title="只匯出這件作品與原圖">交接 JSON</button><button id="quote-download">')
a=a.replace("$('#quote-download').onclick=downloadQuote;","$('#quote-download').onclick=downloadQuote;$('#export-job').onclick=exportJob;")
a=a.replace('async function exportWorkspace()',"""function exportJob(){
 capture();
 const current=clone(active), saved=records.find(r=>r.id===current.id);
 const archive={format:'frame-studio',version:1,exportedAt:new Date().toISOString(),
    records:saved?[saved]:[],drafts:drafts.has(current.id)?[current]:[]};
 download(JSON.stringify(archive,null,2),safeName(current.code+'-'+current.title)+'.json','application/json');
 notice('已匯出本案與原圖',null,null,'',current.id);
}
async function exportWorkspace()""")
a=a.replace('const updates=data.records.filter',"""const first=data.drafts[0]||data.records[0];
 const single=!data.settings && first && [...data.drafts,...data.records].every(r=>r.id===first.id);
 if(single && drafts.has(first.id)){
   const id=crypto.randomUUID();
   for(const r of [...data.drafts,...data.records])r.id=id;
 }
 const updates=data.records.filter""")
a=a.replace("confirm('匯入案件','檔案包含 '","confirm('匯入案件',(single?first.code+' · '+first.title+' — ':'')+'檔案包含 '")
a=a.replace('clone(data.settings):clone(settings);await write',"""clone(data.settings):clone(settings);
 if(single)Object.assign(nextSettings,{selected:first.id,filter:'all',query:''});
 await write""")
a=a.replace("  enableWorkspace();","""  enableWorkspace();
  const action=location.hash;
  if(['#try','#new','#import'].includes(action)){
    history.replaceState(null,'','#list');
    if(action==='#try'){
      const example=await fetch('quote/pine-ridge.json').then(r=>r.json());
      newJob(example.records[0]);
    }else if(action==='#new')newJob();
    else $('#data-open').click();
  }""")
a=a.replace('<html lang="zh-Hant"><meta','<html lang="'+ "'+document.documentElement.lang+'" +'"><meta')
a=a.replace('.facts{flex:1;min-width:0}', '.facts{flex:1;min-width:0;overflow-wrap:anywhere}header,table{overflow-wrap:anywhere}td,th{font-variant-numeric:tabular-nums}').replace('main{margin:0;padding:22px}', 'main{margin:0;padding:16px}table{font-size:13px}th:last-child{white-space:normal}')
(s/'app.js').write_text(a)
sw=(s/'sw.js').read_text().replace('startup1','handoff1').replace("'style.css?v=214'","'style.css?v=215','zh.html','quote/','quote/pine-ridge.json','quote/pine-ridge.html'")
(s/'sw.js').write_text(sw)
