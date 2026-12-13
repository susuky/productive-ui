function adjustTools(){
  const dest=mobile.matches?$('.menu'):$('nav');
  dest.append($('#download'),$('#print'));
  if(!mobile.matches){writing(false);listing(false)}
  if(sheet)render(document.activeElement.matches('input')?document.activeElement:null);
}
function readDocument(raw){
  if(!valid(raw))throw Error('Invalid project');
  const {selection,...data}=raw;
  return {project:data,page:selection?.page,sticker:selection?.sticker};
}
async function start(){
  let saved;
  try{
    const data=JSON.parse(localStorage.getItem(storage));
    if(data&&valid(data.project))saved=data;
  }catch{}
  if(!saved){
    const r=await fetch('./sample.json');
    saved=readDocument(await r.json());
  }
  adjustTools();
  mobile.addEventListener('change',adjustTools);
  storedProject=structuredClone(saved.project);
  restore(saved);historyUI();
  $('#save').onclick=save;$('#undo').onclick=undo;
  $('#download').onclick=()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick=()=>{
    const portable={...project,selection:{page:sheet.id,sticker:item.id}};
    download(project.name+'.json','application/json',JSON.stringify(portable,null,2));
  };
  $('#import').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{
    const file=e.target.files[0];
    if(!file)return;
    try{
      const next=readDocument(JSON.parse(await file.text()));
      record(snapshot(),'Import');
      canResume=false;zoom=1;panX=panY=0;
      writing(false);restore(next);
      notify('Imported · '+sheet.name+' · #'+(selectedIndex+1)+' · Save to keep');
    }catch{notify('Choose a Paperform project JSON file.')}
    e.target.value='';
  };
  document.addEventListener('click',e=>{
    if(!e.target.closest('summary'))$('#tools').open=false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick=()=>window.print();
}
start().catch(err=>{
  $('#status').textContent='Could not load sample.json';
  $('#status').classList.add('problem');
  console.error(err);
});
