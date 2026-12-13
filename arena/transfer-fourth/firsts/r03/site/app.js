"use strict";
const samples={"standards": "id,label,concentration,response,included\r\ns0,Blank,0,0.10,true\r\ns1,A1,10,0.30,true\r\ns2,A1,20,0.50,true\r\ns3,\"B, 30\",30,0.70,true\r\ns4,\"C \"\"40\"\"\",40,0.90,true\r\ns5,\"重測\n50 mg/L\",50,1.45,true\n", "unknowns": "id,label,response\r\nu01,北側,0.50\r\nu02,北側,0.70\r\nu03,\"QC, \"\"低值\"\"\n第二次\",0.20\n"};

const $ = id => document.getElementById(id);
const query = sel => document.querySelector(sel);
const each = (sel,fn) => document.querySelectorAll(sel).forEach(fn);
const html = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
 down:"M6 9l6 6 6-6",arrow:"M12 4v15m-6-6 6 6 6-6",
 new:"M14 3H5v18h14V8z M14 3v5h5 M8 14h8m-4-4v8",
 folder:"M3 18V5h7l2 3h8v3M3 19l3-8h16l-3 8H3z",
 edit:"M4 16 16 4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1zM14 6l4 4",
 sample:"M8 3h8m-6 0v7L4 19a1.5 1.5 0 0 0 1.5 2h13a1.5 1.5 0 0 0 1.5-2l-6-9V3m-7 12h10",
 info:"M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v5m0-9v.6",
 undo:"M4 10h10a6 6 0 0 1 6 6v2 M9 5l-5 5 5 5",redo:"M20 10H10a6 6 0 0 0-6 6v2 M15 5l5 5-5 5",
 save:"M4 3h12l5 5v13H3V3h1zm3 0v6h9V3M7 21v-7h10v7",
 upload:"M4 15v5h16v-5M12 16V3M6.5 8.5 12 3l5.5 5.5",
 download:"M4 15v5h16v-5M12 3v13M6.5 10.5 12 16l5.5-5.5",
 expand:"M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
 close:"M5 5l14 14M5 19 19 5",plus:"M12 4v16M4 12h16",
 check:"M4 12l5 5L20 6",del:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7"
};
const icon = name=>`<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg></i>`;
each('[data-icon]',e=>e.outerHTML=icon(e.dataset.icon));
const headers = {standards:'id,label,concentration,response,included',unknowns:'id,label,response'};
const titles = {standards:'標準品',unknowns:'未知樣本'};
const numeric = v => typeof v==='string' && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(v.trim()) && Number.isFinite(Number(v));
function fail(msg){throw Error(msg)}

// Treat line breaks inside quoted fields as part of the original label.
function decodeCSV(text){
 text=text.replace(/^\uFEFF/,'');
 const rows=[];let row=[],field='',quoted=false,closed=false;
 for(let i=0;i<=text.length;i++){
  const c=text[i];
  if(quoted){
   if(c===undefined)fail('資料中有未閉合的雙引號。');
   if(c==='"'){
    if(text[i+1]==='"'){field+='"';i++}
    else{quoted=false;closed=true}
   }else field+=c;
  }else if(c===','||c==='\r'||c==='\n'||c===undefined){
   row.push(field);field='';closed=false;
   if(c!==','){
    if(row.length>1||row[0].trim())rows.push(row);
    row=[];
    if(c==='\r'&&text[i+1]==='\n')i++;
   }
  }else if(closed)fail('雙引號後應為逗號或換行。');
  else if(c==='"'){
   if(field)fail('欄位中的雙引號需要成對。');
   quoted=true;
  }else field+=c;
 }
 return rows;
}
function validate(rows,type){
 if(!Array.isArray(rows))fail('工作檔缺少'+titles[type]+'資料。');
 const ids=new Set();
 rows.forEach((r,i)=>{
  const msg='第 '+(i+1)+' 筆';
  if(!r||typeof r.id!=='string'||!r.id.trim()||typeof r.label!=='string')fail(msg+'缺少 ID 或名稱欄。');
  if(ids.has(r.id))fail(msg+'的 ID 重複了，請改用不同的 ID。');
  ids.add(r.id);
  if(!numeric(r.response)||!numeric(r.original))fail(msg+'的反應值必須是數字。');
  if(type==='standards'){
   if(!numeric(r.concentration))fail(msg+'的濃度必須是數字。');
   if(typeof r.included!=='boolean')fail(msg+'的 included 應為 true 或 false。');
  }
 });
 return rows;
}
function parseCSV(text,type){
 const rows=decodeCSV(text),head=rows.shift()?.map(x=>x.trim());
 if(head?.join(',')!==headers[type])fail('請依序使用以下欄位');
 if(!rows.length)fail('檔案沒有量測資料。');
 return validate(rows.map((fields,i)=>{
  if(fields.length!==head.length)fail('第 '+(i+1)+' 筆的欄位數應為 '+head.length+'。');
  const r=Object.fromEntries(head.map((key,n)=>[key,fields[n]]));
  if(type==='standards'){
   const flag=r.included.trim().toLowerCase();
   if(flag==='true'||flag==='false')r.included=flag==='true';
   r.concentration=r.concentration.trim();
  }
  r.response=r.response.trim();r.original=r.response;
  return r;
 }),type);
}
function encodeCSV(fields,rows){
 const quote=v=>/[",\n\r]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':String(v);
 return [fields,...rows.map(row=>row.map(quote).join(','))].join('\r\n')+'\r\n';
}
const demo=()=>({name:'範例分析',standards:parseCSV(samples.standards,'standards'),unknowns:parseCSV(samples.unknowns,'unknowns')});
function parseWork(content){
 let d;
 try{d=JSON.parse(content)}catch{fail('請選擇「儲存工作檔」下載的 JSON 檔案。')}
 if(!d||d.format!=='calibra-1'||typeof d.name!=='string'||!d.name.trim())fail('請選擇 Calibra 工作檔。');
 const {name,standards,unknowns}=d;
 validate(standards,'standards');validate(unknowns,'unknowns');
 return {name,standards,unknowns};
}
function download(filename,data,type='text/csv'){
 const a=document.createElement('a');
 const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
 a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
}


// Ordinary least squares about the mean. Subtract the first observation
// before summing to keep close, large measurements numerically distinct.
function fit(rows){
 const points=rows.map((r,i)=>({x:+r.concentration,y:+r.response,i,used:r.included}));
 const inFit=points.filter(p=>p.used),n=inFit.length;
 const model={points,n,peak:null,valid:false};
 if(n<2)return {...model,reason:'至少需要兩筆納入擬合的標準品。'};
 const x0=inFit[0].x,y0=inFit[0].y;
 const sum=fn=>inFit.reduce((s,p)=>s+fn(p),0);
 const dx=sum(p=>p.x-x0)/n,dy=sum(p=>p.y-y0)/n;
 const X=p=>p.x-x0-dx,Y=p=>p.y-y0-dy;
 const xx=sum(p=>X(p)**2),yy=sum(p=>Y(p)**2),xy=sum(p=>X(p)*Y(p));
 if(!xx)return {...model,reason:'請納入至少兩種不同濃度的標準品。'};
 const m=xy/xx,b=(y0+dy)-m*(x0+dx);
 if(![m,b,xx,yy].every(Number.isFinite))return {...model,reason:'量測數值超出計算範圍。'};
 const predict=x=>y0+(dy+m*(x-x0-dx));
 const inverse=y=>x0+(dx+(y-y0-dy)/m);
 const r2=yy?Math.max(0,Math.min(1,1-sum(p=>(Y(p)-m*X(p))**2)/yy)):null;
 let max=0,peak=null,low=Infinity,high=-Infinity,mag=0;
 for(const p of inFit){
  low=Math.min(low,p.x);high=Math.max(high,p.x);mag=Math.max(mag,Math.abs(p.y));
  p.res=Y(p)-m*X(p);
  if(Math.abs(p.res)>max){max=Math.abs(p.res);peak=p.i}
 }
 if(max<=Number.EPSILON*mag*16)peak=null;
 return {...model,m,b,r2,low,high,predict,inverse,peak,max,valid:m!==0,reason:m?'':'擬合線的斜率為 0，請檢查反應值。'};
}
const fmt=(v,places=6)=>v===null||!Number.isFinite(v)?'—': Math.abs(v)>1e8||v&&Math.abs(v)<10**(-places)?v.toExponential(3):String(+v.toFixed(places));
const signed=(v,places=4)=>Math.abs(v)<1e-14?'0.0000':(v>0?'+':'−')+(Math.abs(v)<10**(-places)||Math.abs(v)>9999?Math.abs(v).toExponential(2):Math.abs(v).toFixed(places));
const resultText=x=> !Number.isFinite(x)?'—':x&&Math.abs(x)<1e-6||Math.abs(x)>1e7?x.toExponential(6):x.toFixed(6);
const csvNumber=x=> x&&Math.abs(x)<1e-10||Math.abs(x)>=1e21?x.toExponential(15):x.toFixed(Math.max(12,Math.min(20,13-Math.floor(Math.log10(Math.abs(x)||1)))));
const key='calibra-v1:'+location.pathname.replace(/index\.html$/,'');
let data,model,results,historyBack=[],historyNext=[],saveOK=true;
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved){
  data=saved.data;
  historyBack=saved.back||[];
  historyNext=saved.next||[];
 }
}catch{saveOK=false}
if(!data)data=demo();
function persist(){
 const serialized=JSON.stringify({data,back:historyBack,next:historyNext});
 try{
  localStorage.setItem(key,serialized);
  saveOK=true;
 }catch{
  try{localStorage.setItem(key,JSON.stringify({data}));saveOK=true}catch{saveOK=false}
 }
 const status=saveOK?icon('check')+'已存至本機':'請下載工作檔';
 $('saved').classList.toggle('problem',!saveOK);
 $('saved').innerHTML=$('mobileStatus').innerHTML=status;
}
let timer;
function notify(msg,canUndo=false){
 clearTimeout(timer);
 $('message').hidden=false;
 $('message').innerHTML=html(msg)+(canUndo?'<button id="lastUndo">復原</button>':'');
 if(canUndo)$('lastUndo').onclick=undo;
 timer=setTimeout(()=>$('message').hidden=true,3600);
}
function commit(next,msg,inline=false){
 historyBack.push(data);if(historyBack.length>30)historyBack.shift();
 historyNext=[];data=next;persist();render(inline);
 if(msg)notify(msg,true);
}
function undo(){
 if(!historyBack.length)return;
 historyNext.push(data);data=historyBack.pop();persist();render();notify('已復原');
}
function redo(){
 if(!historyNext.length)return;
 historyBack.push(data);data=historyNext.pop();persist();render();notify('已重做');
}
function change(type,index,patch,msg,inline=false){
 const rows=data[type].slice();
 rows[index]={...rows[index],...patch};
 commit({...data,[type]:rows},msg,inline);
}
function toggle(i){
 const r=data.standards[i];
 change('standards',i,{included:!r.included},(r.included?'已排除 ':'已納入 ')+r.id);
}
function render(inline=false){
 $('message').hidden=true;hideTip();
 model=fit(data.standards);
 results=data.unknowns.map(r=>model.valid?model.inverse(+r.response):null);
 $('name').textContent=data.name;
 document.title=data.name+' · Calibra 校正曲線工作台';
 $('undo').disabled=!historyBack.length;$('redo').disabled=!historyNext.length;
 $('export').disabled=!model.valid||!results.length||!results.every(Number.isFinite);
 $('exportS').disabled=!data.standards.length;
 $('ns').textContent=data.standards.length;
 $('nu').textContent=data.unknowns.length;
 $('count').textContent='已納入 '+model.n+' / '+data.standards.length;
 $('cut').hidden=model.n===data.standards.length;
 const {m,b,r2,peak,points,valid,reason}=model;
 $('model').className=valid?'':'warn';
 $('model').innerHTML=valid?`<div class="metric"><p>決定係數 R²</p><div class="r2" title="${r2}">${r2.toFixed(5)}</div></div>
 <div><p>線性擬合</p><div class="equation" title="斜率 ${m}，截距 ${b}"><em>y</em> = ${fmt(m)}<em>x</em> ${b<0?'−':'+'} ${fmt(Math.abs(b))}</div></div>`:
 `<strong>${m===0?'斜率為 0，無法反推濃度':'等待校正資料'}</strong><p>${reason}</p>`;
 query('.analysis').classList.toggle('noPoints',!points.length);
 $('graphs').hidden=!model.predict;
 $('emptyChart').hidden=!!model.predict;
 $('largest').hidden=peak===null;
 if(peak!==null)$('largest').innerHTML=`<i></i><span>最大絕對殘差　${html(data.standards[peak].id)}　${signed(points[peak].res)}</span>`;
 if(!model.predict){$('curve').replaceChildren();$('residual').replaceChildren()}
 if(!model.predict)$('emptyChart').innerHTML=`<svg viewBox="0 0 160 115" fill="none"><path d="M10 6V103H156" stroke="#a6b7d1" stroke-width="2"/><path d="M20 90L148 18" stroke="#4578ee" stroke-width="2.5" stroke-dasharray="6 6"/><g stroke="#4578ee" stroke-width="2" fill="#edf3ff"><circle cx="41" cy="78" r="6"/><circle cx="87" cy="52" r="6"/><circle cx="131" cy="28" r="6"/></g></svg>${data.standards.length?'<button class="primary" id="seeRows">檢查標準品</button>':'<button class="primary" data-import="standards">'+icon('upload')+'匯入標準品 CSV</button>'}`;
 if($('seeRows'))$('seeRows').onclick=jump;
 if(inline)updateNumbers();
 else{renderTable('standards');renderTable('unknowns')}
 draw();
}


function renderTable(type){
 const table=$(type),s=type==='standards',rows=data[type],title=titles[type];
 if(!rows.length){
  table.innerHTML=`<div class="empty"><strong>尚無${title}</strong><button data-add="${type}">${icon('plus')}新增${title}</button><a href="./samples/${type}.csv" download>下載 CSV 範本</a></div>`;
  return;
 }
 const head=s?`<th class="check"><label title="全部納入或排除"><input id="all" type="checkbox" aria-label="全部納入或排除"></label></th>
 <th class="name">名稱 / ID</th><th style="width:18%">濃度 <span>mg/L</span></th><th style="width:21%">反應值 <span>AU</span></th><th style="width:23%">殘差 <span>AU</span></th>`:
 '<th class="name">名稱 / ID</th><th style="width:25%">反應值 <span>AU</span></th><th style="width:37%">濃度 <span>mg/L</span></th>';
 table.innerHTML=`<table aria-label="${title}"><thead><tr>${head}<th class="actionsCol"></th></tr></thead><tbody>${rows.map((r,i)=>`<tr data-row="${i}" class="${s&&!r.included?'excluded':''}">
 ${s?`<td class="check"><label title="${r.included?'排除':'納入'} ${html(r.id)}"><input type="checkbox" aria-label="納入 ${html(r.id)}" ${r.included?'checked':''}></label></td>`:''}
 <td class="name"><span>${html(r.label)}</span><small>${html(r.id)}</small></td>
 ${s?`<td class="n">${html(r.concentration)}</td>`:''}
 <td class="resp"><input class="response n" inputmode="decimal" autocomplete="off" aria-label="${title} ${html(r.id)} 反應值 AU" value="${html(r.response)}"></td>
 <td class="n computed"></td>
 <td class="actionsCol"><button aria-label="編輯${title} ${html(r.id)}" title="編輯${title} ${html(r.id)}">${icon('edit')}</button></td>
 </tr>`).join('')}</tbody></table>`;
 if(s){
  $('all').indeterminate=model.n>0&&model.n<rows.length;
  $('all').checked=model.n===rows.length;
  $('all').onchange=e=>{
   const included=e.target.checked;
   commit({...data,standards:rows.map(r=>({...r,included}))},included?'已納入全部標準品':'已排除全部標準品');
   $('all').focus({preventScroll:true});
  };
 }
 table.querySelectorAll('tbody tr').forEach((tr,i)=>{
  const input=tr.querySelector('.response');
  input.onfocus=()=>input.select();
  input.onkeydown=e=>{
   if(e.key==='Escape'){input.value=data[type][i].response;input.blur()}
   if(e.key==='Enter'){e.preventDefault();input.blur()}
  };
  input.onchange=()=>{
   const value=input.value.trim();
   if(!numeric(value)){
    input.value=data[type][i].response;notify('反應值必須是數字，已保留上次量測值。');return;
   }
   if(value!==data[type][i].response)change(type,i,{response:value},'已更新 '+data[type][i].id+' 的反應值',true);
  };
  tr.querySelector('button').onclick=()=>edit(type,i);
  if(s){
   tr.querySelector('[type=checkbox]').onchange=()=>{
    toggle(i);
    table.querySelectorAll('tbody [type=checkbox]')[i]?.focus({preventScroll:true});
   };
   tr.onpointerenter=()=>{if(!pinned)highlight(i)};
   tr.onpointerleave=()=>{if(!pinned)highlight(-1)};
  }
 });
 updateNumbers(type);
}
function updateNumbers(type){
 if(!type){updateNumbers('standards');updateNumbers('unknowns');return}
 $(type).querySelectorAll('tbody tr').forEach((tr,i)=>{
  const r=data[type][i],cell=tr.querySelector('.computed'),input=tr.querySelector('.response');
  input.parentNode.classList.toggle('edited',r.original!==r.response);
  input.title=r.original===r.response?'點選修改反應值':'原始反應值 '+r.original+' AU';
  input.defaultValue=r.response;
  if(input!==document.activeElement)input.value=r.response;
  if(type==='standards'){
   const res=model.points[i].res;
   cell.classList.toggle('peak',i===model.peak);
   cell.textContent=res===undefined?r.included?'—':'已排除':signed(res);
   cell.title=res===undefined?'':String(res)+' AU';
  }else{
   const x=results[i],delta=Math.max(1,Math.abs(x))*Number.EPSILON*16;
   cell.classList.add('value');
   cell.innerHTML=resultText(x)+(Number.isFinite(x)&&(x<model.low-delta||x>model.high+delta)?'<small>超出校正範圍</small>':'');
   cell.title=Number.isFinite(x)?x+' mg/L':model.reason;
  }
 });
}
function jump(){
 if(document.body.classList.contains('zoom'))zoom();
 $('standardSection').scrollIntoView({block:'start'});
}
$('jump').onclick=jump;
function zoom(){
 const expanded=document.body.classList.toggle('zoom');
 $('expand').innerHTML=icon(expanded?'close':'expand');
 $('expand').title=expanded?'縮小圖表':'放大圖表';
 $('expand').setAttribute('aria-label',$('expand').title);
 query('.data').inert=expanded;query('header').inert=expanded;
 hideTip();
}
$('expand').onclick=zoom;


function scale(low,high,segments){
 if(low===high){const pad=Math.abs(low)*.1||.1;low-=pad;high+=pad}
 const raw=(high-low)/segments,unit=10**Math.floor(Math.log10(raw));
 const step=([1,2,2.5,5,10].find(n=>n>=raw/unit-1e-8)||10)*unit;
 const min=Math.floor(low/step+1e-12),max=Math.ceil(high/step-1e-12);
 const ticks=Array.from({length:Math.min(max-min+1,18)},(_,i)=>(min+i)*step);
 return {low:min*step,high:max*step,ticks};
}
function draw(){
 if(!model.predict)return;
 const {points,predict,low,high,peak,max}=model;
 const width=$('curve').clientWidth,height=$('curve').clientHeight,resH=$('residual').clientHeight;
 if(!width||!height||!resH)return;
 let x0=low,x1=high,y0=Math.min(predict(low),predict(high)),y1=Math.max(predict(low),predict(high));
 for(const p of points){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
 if(y0>0&&y0<.4*(y1-y0))y0=0;
 const xs=scale(x0,x1,width<390?5:7),ys=scale(y0,y1,height<205?4:6);
 const rmax=peak===null ? .01 : scale(0,max,1).high;
 const tag=v=>(v&&Math.abs(v)<1e-5)||Math.abs(v)>1e6?v.toExponential(2):String(+v.toPrecision(10));
 const yticks=ys.ticks.map(tag),rticks=[-rmax,0,rmax].map(tag);
 const left=Math.max(39,Math.max(...[...yticks,...rticks].map(t=>t.length))*7+16);
 const right=width-Math.max(17,tag(xs.high).length*4+3);
 const X=x=>left+(right-left)*(x-xs.low)/(xs.high-xs.low);
 const bottom=height-25,base=(resH-23)/2;
 const Y=y=>bottom-(bottom-12)*(y-ys.low)/(ys.high-ys.low);
 const R=r=>base-(base-10)*r/rmax;
 const line=(x1,y1,x2,y2,c)=>`<line class="${c}" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}"/>`;
 const label=(x,y,t,align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}">${t}</text>`;
 const frame=(h,ticks,toY,resid=false)=>{
  const floor=h-25,top=resid?10:12;
  return ticks.map(v=>line(left,toY(v),right,toY(v),resid&&v===0?'zero':'grid')+label(left-12,toY(v)+4,tag(v),'end')).join('')+
   xs.ticks.map(v=>line(X(v),top,X(v),floor,'grid')+label(X(v),floor+20,tag(v))).join('')+
   (resid?'':line(left,top,left,floor,'axis')+line(left,floor,right,floor,'axis'));
 };
 function point(p,resid=false){
  if(resid&&!p.used)return '';
  const r=data.standards[p.i],x=X(p.x),y=resid?R(p.res):Y(p.y),isPeak=peak===p.i;
  const stem=!p.used?'':resid?line(x,base,x,y,'stem'):line(x,Y(predict(p.x)),x,y,'gap');
  const marker=p.used?`<circle class="marker" cx="${x}" cy="${y}" r="${resid?5.6:6.6}"/>`:
    `<path d="M-5 -5L5 5M5 -5L-5 5" transform="translate(${x} ${y})" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>`;
  const caption=isPeak&&!resid&&r.id.length<10?label(x>width/2?x-13:x+13,y+4,html(r.id),x>width/2?'end':'start'):'';
  return `<g class="point ${!p.used?'out':isPeak?'peak':''}" data-point="${p.i}" tabindex="0" role="button" aria-label="${html(r.id+' '+r.label)} ${resid?'殘差 '+signed(p.res):'反應值 '+r.response} AU，${p.used?'已納入':'已排除'}">${stem}<circle class="halo" cx="${x}" cy="${y}" r="13"/>${marker}${caption}<circle cx="${x}" cy="${y}" r="13" fill="transparent"/></g>`;
 }
 $('curve').innerHTML=`<svg aria-label="標準品反應值與線性擬合">${frame(height,ys.ticks,Y)}${line(X(low),Y(predict(low)),X(high),Y(predict(high)),'fit')}${points.map(p=>point(p)).join('')}</svg>`;
 $('residual').innerHTML=`<svg aria-label="納入標準品的反應值殘差">${frame(resH,[-rmax,0,rmax],R,true)}${points.map(p=>point(p,true)).join('')}</svg>`;
 each('.point',el=>{
  const i=+el.dataset.point;
  el.onpointerenter=e=>{if(!pinned&&e.pointerType!=='touch')tooltip(i,el,false)};
  el.onpointerleave=()=>{if(!pinned)hideTip()};
  el.onfocus=()=>{if(!pinned)tooltip(i,el,false)};
  el.onblur=()=>{if(!pinned)hideTip()};
  el.onclick=()=>tooltip(i,el,true);
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tooltip(i,el,true);$('pointAction').focus()}};
 });
}
let pinned=false;
function highlight(i){
 each('.active',el=>el.classList.remove('active'));
 if(i>=0)each(`[data-point="${i}"], #standards [data-row="${i}"]`,el=>el.classList.add('active'));
}
function hideTip(){
 pinned=false;$('tip').hidden=true;highlight(-1);
}
function tooltip(i,el,stick){
 const p=model.points[i],r=data.standards[i],tip=$('tip');
 const pos=el.querySelector('.halo').getBoundingClientRect();
 pinned=stick;highlight(i);
 tip.hidden=false;tip.className=stick?'stuck':'';
 tip.innerHTML=`<strong>${html(r.id)}　${html(r.label)}</strong><p>濃度 <b>${html(r.concentration)} mg/L</b></p><p>反應值 <b>${html(r.response)} AU</b></p>
 ${p.used?`<p>擬合值 <b>${fmt(model.predict(p.x))} AU</b></p><p>殘差 <b>${signed(p.res,6)} AU</b></p>`:'<p>已排除</p>'}
 ${stick?`<button id="pointAction">${p.used?'排除此標準品':'重新納入擬合'}</button>`:''}`;
 tip.style.left=Math.min(Math.max(10,pos.right+tip.offsetWidth>innerWidth-12?pos.left-tip.offsetWidth-2:pos.right+2),innerWidth-tip.offsetWidth-10)+'px';
 tip.style.top=Math.min(Math.max(10,pos.top-40),innerHeight-tip.offsetHeight-10)+'px';
 if(stick)$('pointAction').onclick=()=>toggle(i);
}
$('largest').onclick=()=>tooltip(model.peak,query('#residual [data-point="'+model.peak+'"]'),true);
const observer=new ResizeObserver(()=>{hideTip();draw()});
observer.observe($('curve'));observer.observe($('residual'));
window.addEventListener('scroll',hideTip);


function menu(open){
 $('fileMenu').hidden=!open;
 $('menuButton').setAttribute('aria-expanded',String(open));
}
$('menuButton').onclick=()=>menu($('fileMenu').hidden);
document.addEventListener('click',e=>{
 if(!e.target.closest('#menuButton'))menu(false);
 if(!e.target.closest('.point,#tip,#largest'))hideTip();
 const el=e.target.closest('button');if(!el)return;
 if(el.dataset.add)edit(el.dataset.add);
 if(el.dataset.import)$(el.dataset.import==='standards'?'inStandards':'inUnknowns').click();
});
document.addEventListener('keydown',e=>{
 if($('dialog').open)return;
 if(e.key==='Escape'){
  if(pinned)hideTip();
  else if(document.body.classList.contains('zoom'))zoom();
  else if(!$('fileMenu').hidden){menu(false);$('menuButton').focus()}
  return;
 }
 if(!(e.ctrlKey||e.metaKey))return;
 const key=e.key.toLowerCase();
 if(key==='s'){e.preventDefault();document.activeElement.blur();$('save').click();return}
 if(e.target.matches('input.response')&&e.target.value!==e.target.defaultValue)return;
 if(key==='z'||key==='y'){e.preventDefault();if(key==='y'||e.shiftKey)redo();else undo()}
});
$('undo').onclick=undo;$('redo').onclick=redo;

function dialog(title,body,ok,action,extra=''){
 const modal=$('dialog');
 $('dialogTitle').textContent=title;
 $('contents').innerHTML=body;
 $('extra').innerHTML=extra;
 $('error').hidden=true;
 $('cancel').hidden=!action;
 $('ok').textContent=ok;
 $('form').onsubmit=e=>{
  e.preventDefault();
  try{if(action)action();modal.close()}
  catch(error){$('error').textContent=error.message;$('error').hidden=false}
 };
 if(!modal.open)modal.showModal();
 const focus=$('contents').querySelector('input:not([readonly])')||$('ok');
 focus.focus();if(focus.select)focus.select();
}
$('cancel').onclick=$('close').onclick=()=>$('dialog').close();
$('how').onclick=$('info').onclick=()=>dialog('校正曲線工作台',`
<p><strong>開始分析</strong><br>點選左上方的分析名稱，新增空白分析或開啟工作檔。匯入 CSV 會取代同一類資料，可按復原。</p>
<p><strong>調整標準品</strong><br>取消勾選或點圖上的資料點排除。點選反應值可直接修改，按 Enter 套用，Esc 取消。用鉛筆按鈕還原原始值。</p>
<p><strong>線性擬合</strong><br>以納入的標準品做普通最小平方法迴歸，自由估計截距。x 為濃度（mg/L），y 為反應值（AU）。殘差為實測值減去擬合值。橘點標示絕對殘差最大的標準品。</p>
<p><strong>未知樣本濃度</strong><br>以反應值減去截距，再除以斜率。超出納入標準品的濃度範圍時，表格會標示外推結果。</p>
<p><strong>儲存與匯出</strong><br>本機自動保存目前分析。儲存工作檔可在其他瀏覽器繼續分析，匯出結果會下載未知樣本的濃度 CSV。</p>
<p><a download href="./samples/standards.csv">標準品 CSV 範本</a>　<a download href="./samples/unknowns.csv">未知樣本 CSV 範本</a></p>`,'知道了');
function named(isNew){
 dialog(isNew?'新增空白分析':'重新命名',`<label>分析名稱<input id="analysisName" value="${isNew?'未命名分析':html(data.name)}" required></label>${isNew?'<p>目前的分析會被取代。若要保留獨立副本，請先儲存工作檔。</p>':''}`,isNew?'建立分析':'套用',()=>{
  const name=$('analysisName').value.trim();
  if(!name)fail('請輸入分析名稱。');
  commit(isNew?{name,standards:[],unknowns:[]}:{...data,name},isNew?'已建立空白分析':'已重新命名');
 });
}
$('new').onclick=()=>named(true);$('rename').onclick=()=>named(false);
$('demo').onclick=()=>dialog('載入範例資料','<p>以 6 筆標準品和 3 筆未知樣本取代目前的分析？</p>','載入範例',()=>commit(demo(),'已載入範例資料'));
function edit(type,i){
 const s=type==='standards',add=i===undefined,rows=data[type],title=titles[type];
 let index=rows.length+1;
 const prefix=s?'s':'u';
 while(rows.some(r=>r.id===prefix+index))index++;
 const r=add?{id:prefix+index,label:'',concentration:'',response:'',included:true}:rows[i];
 const corrected=!add&&r.original!==r.response;
 dialog((add?'新增':'編輯')+title,`
 <label>ID<input id="rid" required value="${html(r.id)}" ${add?'':'readonly'}></label>
 <label>名稱<textarea id="rlabel" rows="2">${html(r.label)}</textarea></label>
 <div class="fieldpair">${s?`<label>濃度 mg/L<input required id="cx" inputmode="decimal" value="${html(r.concentration)}"></label>`:''}
 <label>反應值 AU<input id="ry" required inputmode="decimal" value="${html(r.response)}"></label></div>
 ${corrected?`<button type="button" id="restore" style="color:var(--blue)">${icon('undo')}還原原始值 ${html(r.original)} AU</button>`:''}
 ${s?`<label class="inline"><input type="checkbox" id="use" ${r.included?'checked':''}>納入擬合</label>`:''}`,
 add?'新增':'套用',()=>{
  const id=add?$('rid').value.trim():r.id,response=$('ry').value.trim();
  if(!id)fail('請輸入 ID。');
  if(add&&rows.some(item=>item.id===id))fail('此 ID 已存在，請改用其他 ID。');
  if(s&&!numeric($('cx').value))fail('請輸入有效濃度。');
  if(!numeric(response))fail('請輸入有效反應值。');
  let label=$('rlabel').value;
  if(!add&&r.label.replace(/\r\n?/g,'\n')===label)label=r.label;
  const next={id,label,response,original:add?response:r.original};
  if(s)Object.assign(next,{concentration:$('cx').value.trim(),included:$('use').checked});
  if(add){commit({...data,[type]:[...rows,next]},'已新增 '+id);$(type).scrollTop=$(type).scrollHeight}
  else change(type,i,next,'已更新 '+id);
 },add?'':`<button type="button" id="delete">${icon('del')}刪除</button>`);
 $('rlabel').value=r.label;
 if(!add){$('ry').focus();$('ry').select()}
 if(corrected)$('restore').onclick=()=>{$('ry').value=r.original;$('ry').focus()};
 if(!add)$('delete').onclick=()=>dialog('刪除'+title,`<p>刪除 ${html(r.id)}　${html(r.label)}？</p>`,'刪除',()=>commit({...data,[type]:rows.filter((_,n)=>n!==i)},'已刪除 '+r.id));
}


$('quickNew').onclick=$('new').onclick;
$('quickOpen').onclick=$('open').onclick=()=>$('inWork').click();
for(const [key,type] of [['inWork','work'],['inStandards','standards'],['inUnknowns','unknowns']]){
 $(key).onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
   const content=await file.text();
   if(type==='work'){
    const project=parseWork(content);
    commit(project,'已開啟 '+project.name);
   }else{
    const rows=parseCSV(content,type);
    const name=data.name==='範例分析'?file.name.replace(/\.csv$/i,'')||'未命名分析':data.name;
    commit({...data,name,[type]:rows},'已匯入 '+rows.length+' 筆'+titles[type]);
    $(type).scrollTop=0;
   }
  }catch(error){
   dialog(type==='work'?'無法開啟工作檔':'無法匯入'+titles[type],`<p>${html(error.message)}</p>${type==='work'?'':`<code>${headers[type]}</code><p><a download href="./samples/${type}.csv">下載${titles[type]} CSV 範本</a></p>`}<p>已保留原有資料。</p>`,'關閉');
  }
 };
}
$('save').onclick=()=>{
 const analysis={
  slope:model.m??null,intercept:model.b??null,rSquared:model.r2??null,
  residuals:model.points.map(p=>p.res??null),concentrations:results
 };
 download(data.name+'.calibra.json',JSON.stringify({format:'calibra-1',...data,analysis},null,2),'application/json');
 notify('已下載完整工作檔');
};
$('exportS').onclick=()=>{
 download('standards.csv',encodeCSV(headers.standards,data.standards.map(r=>[r.id,r.label,r.concentration,r.response,r.included])));
 notify('已匯出標準品 CSV');
};
$('export').onclick=()=>{
 download('results.csv',encodeCSV(headers.unknowns+',concentration',data.unknowns.map((r,i)=>[r.id,r.label,r.response,csvNumber(results[i])])));
 notify('已匯出 '+results.length+' 筆未知樣本結果');
};
persist();render();

