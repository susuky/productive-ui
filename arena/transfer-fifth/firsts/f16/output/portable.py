from pathlib import Path
p=Path('site/app.js')
s=p.read_text()
s=s.replace('''function create(a){
  openDoc(state.docs.push(makeDoc(a))-1);
}''','''function create(a,versions=[]){
  openDoc(state.docs.push({...makeDoc(a),versions})-1);
}''')
s=s.replace("const id=val('part-id'),name=val('part-name');","const id=adding?val('part-id'):source.id,name=val('part-name');")
s=s.replace('''function importFile(){''','''function readFileData(raw){
  const data=JSON.parse(raw);
  if(data?.format!=='Stackline project')return {a:loadDrawing(data),versions:[]};
  const a=loadDrawing(data.drawing);
  need(Array.isArray(data.versions),'This project is missing its versions.');
  const versions=data.versions.map((v,i)=>{
    need(hasText(v?.name)&&hasText(v.created)&&Number.isFinite(Date.parse(v.created)),'Invalid version '+(i+1)+'.');
    const row=loadDrawing(v.drawing);
    need(row.id===a.id,'Version '+(i+1)+' belongs to another assembly.');
    return {name:v.name,created:v.created,a:row};
  });
  return {a,versions};
}
function importFile(){''')
s=s.replace("Drawing JSON</label>","Drawing or project JSON</label>")
s=s.replace("const a=loadDrawing(JSON.parse(text.replace(/^\\uFEFF/,'')));\n      received=a;","const {a,versions}=readFileData(text.replace(/^\\uFEFF/,''));\n      received={a,versions};")
s=s.replace("+' dimensions · '+state.display+'</p>'+stats(measure(a),state.display);","+' dimensions'+(versions.length?' · '+versions.length+' saved versions':'')+' · '+state.display+'</p>'+stats(measure(a),state.display);")
s=s.replace("if(received)create(received);","if(received)create(received.a,received.versions);")
s=s.replace("""    '<button type="button" class="choice" data-do="csv">""","""    (doc().versions.length?'<button type="button" class="choice" data-do="project"><span>Project JSON<small>Current drawing and all saved versions</small></span>'+icon('download')+'</button>':'')+
    '<button type="button" class="choice" data-do="csv">""")
s=s.replace("""const a=drawing(),json=type==='json';
  const blob=new Blob([json?JSON.stringify(a,null,2):csv(a)]""","""const a=drawing(),json=type!=='csv';
  const data=type==='project'?{format:'Stackline project',drawing:a,
    versions:doc().versions.map(v=>({name:v.name,created:v.created,drawing:v.a}))}:a;
  const blob=new Blob([json?JSON.stringify(data,null,2):csv(a)]""")
s=s.replace("+' .'+type;","+' .'+type;").replace("+'.'+type;","+(type==='project'?'.stackline.json':'.'+type);")
s=s.replace("case 'json':case 'csv':download(act);","case 'json':case 'project':case 'csv':download(act);")
s=s.replace("Saved versions stay on this device. You can compare or reopen them from Compare.","Open Compare to review or restore versions. Export Project JSON to take them to another device.")
p.write_text(s)
p=Path('site/style.css')
s=p.read_text().replace('@container dimensions (width < 19em)','@container dimensions (width < 16em)')
s=s[:s.index('@media(max-width:369px){\n.stack{container-name:compact}')]
p.write_text(s)
