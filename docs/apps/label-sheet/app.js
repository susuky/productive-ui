(() => {
  'use strict';
  const M=globalThis.LabelSheets,$=id=>document.getElementById(id);
  const source=$('inventory'), stock=$('stock'),start=$('start'),saved=$('saved'), mount=$('printMount');
  const key='productive-ui.label-sheet.v1',demo=source.value;
  const context=document.createElement('canvas').getContext('2d');
  let model, page=0, importUndo=null;
  const defaults=()=>({raw:demo,stock:'a4',start:'1',page:0});
  function read() {
    const str=localStorage.getItem(key);
    const data=str ? JSON.parse(str) : null;
    return data && typeof data.raw==='string' && Object.hasOwn(M.types,data.stock) ? data : null;
  }
  function savedState(text,kind){saved.textContent=text;saved.parentElement.dataset.state=kind;}
  function write(patch) {
    try {
      const merged=Object.assign(defaults(),read()||{},patch);localStorage.setItem(key,JSON.stringify(merged));
      savedState('Saved on this device','saved');
    } catch {savedState('Not saved on this device','unavailable');}
  }
  function load(data){source.value=data.raw;stock.value=data.stock;start.value=String(data.start??1);page=Math.max(0,parseInt(data.page,10)||0);}
  try {const data=read();if(data){load(data);savedState('Saved on this device','saved');}} catch {savedState('Not saved on this device','unavailable');}
  const numberLabel=(n,one,many)=>n+' '+(n===1?one:many);
  function measure(str,size,weight,family){context.font=weight+' '+size+'px '+family;return context.measureText(str).width;}
  function render(){
    const t=M.types[stock.value],cap=t.cols*t.rows,n=Number(start.value),parsed=M.parse(source.value);
    const badStart=!Number.isInteger(n)||n<1||n>cap;
    const issue=parsed.issues[0]||(badStart ? {row:null,reason:'Choose a first slot from 1 to '+cap+'.'} : null);
    const pages=issue?[]:M.paginate(parsed.labels,t,n);
    page=Math.min(Math.max(page,0),Math.max(0,pages.length-1));
    model={t,cap,parsed,pages,issue};
    $('printSize').textContent='@page{size:'+t.w+'mm '+t.h+'mm;margin:0}';
    start.max=String(cap);source.setAttribute('aria-invalid',String(parsed.issues.length>0));start.setAttribute('aria-invalid',String(badStart));
    $('errors').hidden=!issue;
    if(issue){
      $('errorText').textContent=(issue.row?'Row '+issue.row+': ':'')+issue.reason+(parsed.issues.length>1?' ('+parsed.issues.length+' rows need attention.)':'');
      $('fixRow').textContent=issue.row?'Go to row '+issue.row:'Edit first slot';
    }
    $('sheetFrame').hidden=!pages.length;$('empty').hidden=!!pages.length;
    $('emptyTitle').textContent=issue?'Check the list before printing':'No labels yet';
    $('emptyHint').textContent=issue?((issue.row?'Row '+issue.row+': ':'')+issue.reason):'Add an item name or import a CSV.';
    $('stats').textContent=pages.length?numberLabel(parsed.rows.length,'item','items')+' · '+numberLabel(parsed.labels.length,'label','labels'):(issue?'Print paused':'0 labels');
    const label=pages.length?'Sheet '+(page+1)+' of '+pages.length:'No sheets';
    $('position').setAttribute('aria-label',label);$('position').firstElementChild.textContent=label;$('position').lastElementChild.textContent=pages.length?(page+1)+' / '+pages.length:'0 / 0';
    $('prev').disabled=page===0||!pages.length;$('next').disabled=page>=pages.length-1;
    $('print').disabled=$('download').disabled=!pages.length;$('saveCsv').disabled=!!parsed.issues.length||!parsed.rows.length;
    $('dimensions').textContent=t.name+' · '+t.w+' × '+t.h+' mm';$('slots').textContent=t.cols+' × '+t.rows+' slots';
    $('sheetFrame').style.setProperty('--ratio',String(t.w/t.h));
    $('paper').innerHTML=pages.length?M.svg(t,pages[page],page,pages.length,true,measure):'';
    mount.replaceChildren();
  }
  function focusProblem(){
    const issue=model.issue;
    if(!issue||issue.row){source.focus();if(issue?.row){const lines=source.value.split('\n');const pos=lines.slice(0,issue.row-1).reduce((n,v)=>n+v.length+1,0);source.setSelectionRange(pos,pos+(lines[issue.row-1]?.length||0));}}
    else start.focus();
  }
  function switchPane(id){document.body.dataset.pane=id;$('editTab').setAttribute('aria-pressed',String(id==='edit'));$('previewTab').setAttribute('aria-pressed',String(id==='preview'));}
  $('editTab').onclick=()=>switchPane('edit');$('previewTab').onclick=()=>switchPane('preview');
  $('returnEdit').onclick=$('fixRow').onclick=()=>{switchPane('edit');focusProblem();};
  source.addEventListener('input',()=>{importUndo=null;$('undoImport').hidden=true;$('fileNote').textContent='';render();write({raw:source.value,page});});
  start.addEventListener('input',()=>{page=0;render();write({start:start.value,page});});
  stock.addEventListener('change',()=>{let hadReset=false;const t=M.types[stock.value];if(Number(start.value)>t.cols*t.rows){start.value='1';hadReset=true;}page=0;render();$('fileNote').textContent=hadReset?'First slot reset to 1 for this grid.':'';write({stock:stock.value,start:start.value,page});});
  function move(inc){page+=inc;render();write({page});}
  $('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
  function blob(text,type,name){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1800);}
  function markup(){const {t,pages}=model;return pages.map((s,i)=>M.article(M.svg(t,s,i,pages.length,false,measure),t)).join('');}
  function preparePrint(){if(model.pages.length)mount.innerHTML=markup();else mount.textContent=model.issue?model.issue.reason:'Add an item before printing.';}
  window.addEventListener('beforeprint',preparePrint);
  window.addEventListener('afterprint',()=>mount.replaceChildren());
  $('print').onclick=()=>{if(model.pages.length){preparePrint();window.print();}};
  $('download').onclick=()=>{if(model.pages.length)blob(M.printable(model.t,markup()),'text/html;charset=utf-8','inventory-labels-'+stock.value+'.html');};
  $('saveCsv').onclick=()=>blob(M.csv(model.parsed.rows),'text/csv;charset=utf-8','inventory-list.csv');
  $('import').onclick=()=>$('file').click();
  $('file').addEventListener('change',async()=>{
    const f=$('file').files[0];$('file').value='';if(!f)return;
    if(f.size>131072){$('fileNote').textContent='Use a CSV or TSV smaller than 128 KB.';return;}
    try {
      const raw=await f.text();
      importUndo={raw:source.value,page};source.value=raw;page=0;render();write({raw,page});
      $('undoImport').hidden=false;$('fileNote').textContent='Imported '+f.name+'.';
    } catch {$('fileNote').textContent='Could not read this file. Paste the list instead.';}
  });
  $('undoImport').onclick=()=>{if(!importUndo)return;source.value=importUndo.raw;page=importUndo.page;importUndo=null;$('undoImport').hidden=true;render();write({raw:source.value,page});$('fileNote').textContent='Previous list restored.';};
  window.addEventListener('storage',e=>{if(e.key!==key)return;try{const data=read();if(!data)return;load(data);importUndo=null;$('undoImport').hidden=true;render();savedState('Saved on this device','saved');}catch{}});
  render();
  if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
