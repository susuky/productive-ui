"use strict";
const columns={standards:"id,label,concentration,response,included",unknowns:"id,label,response"};
const numeric=v=>typeof v==="string" && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(v.trim()) && Number.isFinite(+v);
const quote=v=>/[",\r\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':v;
function parseCSV(input){
  const text=input.replace(/^\uFEFF/,"");
  let rows=[],row=[],field="",open=false,end=false;
  function flush(){row.push(field);field="";end=false}
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(open){
      if(c!=='"') field+=c;
      else if(text[i+1]==='"'){field+='"';i++}
      else {open=false;end=true}
    } else if(c===',') flush();
    else if(c==='\n'||c==='\r'){
      if(row.length||field||end){flush();rows.push(row);row=[]}
      if(c==='\r'&&text[i+1]==='\n') i++;
    } else if(!field&&!end&&c==='"') open=true;
    else if(c==='"'||end) throw Error('第 '+(rows.length+1)+' 筆的雙引號格式錯誤。');
    else field+=c;
  }
  if(open) throw Error('請補上欄位結尾的雙引號。');
  if(row.length||field||end){flush();rows.push(row)}
  const header=rows.shift()?.map(v=>v.trim()).join(',');
  const kind=Object.keys(columns).find(k=>columns[k]===header);
  if(!kind) throw Error('請使用下方列出的 CSV 欄位順序。');
  const records=rows.map((cells,i)=>{
    if(cells.length!==header.split(',').length) throw Error('第 '+(i+2)+' 筆欄位數量錯誤，含逗號的文字請用雙引號包住。');
    const record=Object.fromEntries(header.split(',').map((name,j)=>[name,cells[j]]));
    if(kind==='standards'){
      if(!/^(true|false)$/i.test(record.included.trim())) throw Error(record.id+' 的 included 請填 true 或 false。');
      record.included=record.included.trim().toLowerCase()==='true';
    }
    return record;
  });
  checkRows(kind,records);
  return [kind,records];
}
function checkRows(kind,records){
  if(!Array.isArray(records)) throw Error('缺少工作檔資料。');
  const ids=new Set();
  for(const [i,r] of records.entries()){
    if(typeof r?.id!=='string'||!r.id.trim()||typeof r.label!=='string') throw Error('請檢查第 '+(i+2)+' 筆的 id 和 label。');
    if(ids.has(r.id)) throw Error('id 重複，請修改 '+r.id+'。');
    ids.add(r.id);
    if(!numeric(r.response)) throw Error(r.id+' 的 response 請填數值。');
    if(kind==='standards'&&(!numeric(r.concentration)||typeof r.included!=='boolean')) throw Error(r.id+' 的 concentration 請填數值，included 請填 true 或 false。');
    for(const key of ['past','future']) if(key in r && (!Array.isArray(r[key])||!r[key].every(numeric)))throw Error('請檢查 '+r.id+' 的編輯紀錄。');
  }
}
function regression(records){
  const a=records.filter(r=>r.included),n=a.length;
  if(n<2)return {n,error:"請納入至少兩個濃度不同的標準品。"};
  const dx=r=>+r.concentration-(+a[0].concentration),dy=r=>+r.response-(+a[0].response);
  const sum=f=>a.reduce((s,r)=>s+f(r),0);
  const mx=sum(dx)/n,my=sum(dy)/n,xx=sum(r=>(dx(r)-mx)**2),yy=sum(r=>(dy(r)-my)**2);
  if(!xx)return {n,error:"所有納入的濃度相同，請加入另一種濃度。"};
  const xy=sum(r=>(dx(r)-mx)*(dy(r)-my)),m=xy/xx,x0=mx+(+a[0].concentration),y0=my+(+a[0].response),b=y0-m*x0;
  if(!Number.isFinite(m)||!Number.isFinite(b))return {n,error:"數值超出計算範圍，請調整量測單位。"};
  const predict=x=>m*(x-x0)+y0;
  const residual=r=>+r.response-predict(+r.concentration);
  const inverse=y=>m?(y-y0)/m+x0:NaN;
  const r2=yy?Math.min(1,Math.max(0,xy/xx*(xy/yy))):NaN;
  return {n,m,b,r2,predict,residual,inverse};
}
function concentration(v){
  if(!Number.isFinite(v))throw Error('無法反推濃度，請檢查目前的斜率與量測值。');
  const s=String(+v.toPrecision(15));
  return s.includes('e')?v.toFixed(Math.min(100,Math.max(12,14-Math.floor(Math.log10(Math.abs(v)))))):s.includes('.')?s.padEnd(s.indexOf('.')+7,'0'):s+'.000000';
}
function csv(kind,arr,fit){
  const head=columns[kind]+(kind==='unknowns'?',concentration':'');
  return [head,...arr.map(r=>head.split(',').map(k=>quote(kind==='unknowns'&&k==='concentration'?concentration(fit.inverse(+r.response)):r[k])).join(','))].join('\r\n')+'\r\n';
}
