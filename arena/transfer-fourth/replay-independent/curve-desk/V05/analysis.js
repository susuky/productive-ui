'use strict';
const fields = {
  std: ['id','label','concentration','response','included'],
  unk: ['id','label','response'],
};
const kindName = {std:'標準品', unk:'未知樣本'};
const own = (object,key) => Object.prototype.hasOwnProperty.call(object,key);

function decimal(value) {
  const s=String(value).trim();
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?$/.test(s) || !Number.isFinite(Number(s))) throw Error('請輸入有效數值。');
  return s;
}
function checkedRows(kind,rows) {
  if (!Array.isArray(rows)) throw Error('缺少'+kindName[kind]+'資料。');
  const ids=new Set();
  return rows.map((item,i)=>{
    const prefix=kindName[kind]+'第 '+(i+1)+' 筆';
    if (!item || fields[kind].some(key=>!own(item,key))) throw Error(prefix+'缺少欄位。');
    if (typeof item.id!=='string'|| !item.id.trim() ||typeof item.label!=='string') throw Error(prefix+'的 ID 或名稱格式有誤。');
    if (ids.has(item.id)) throw Error(prefix+'與其他資料的 ID 重複，請確認「'+item.id+'」。');
    ids.add(item.id);
    let row={id:item.id,label:item.label};
    for (let key of ['concentration','response','original']) {
      if(key==='concentration'&&kind==='unk' || key==='original'&&!own(item,key)) continue;
      try {row[key]=decimal(item[key])}
      catch {throw Error(prefix+'（'+item.id+'）的 '+key+' 必須是有效數值。')}
    }
    if(kind==='std') {
      const included=String(item.included).trim().toLowerCase();
      if(!['true','false'].includes(included)) throw Error(prefix+'的 included 必須填入 true 或 false。');
      row.included=included==='true';
    }
    return row;
  });
}

// The scanner retains every character within quotes, including CRLF.
function parseCSV(kind,source) {
  source=source.replace(/^\uFEFF/,'');
  const records=[];
  let line=[],field='',quoted=false,closed=false;
  function pushField(){line.push(field);field='';closed=false}
  function endRecord(){if(line.length||field!==''||closed) {pushField();records.push(line);line=[]}}
  for(let i=0;i<source.length;i++) {
    const c=source[i];
    if(quoted) {
      if(c==='"') {
        if(source[i+1]==='"') {field+='"';i++}
        else {quoted=false;closed=true}
      } else field+=c;
    } else if(c===',') pushField();
    else if(c==='\r'||c==='\n') {endRecord(); if(c==='\r'&&source[i+1]==='\n') i++}
    else if(c==='"'&&!closed&&!field.length) quoted=true;
    else if(c==='"'||closed) throw Error('第 '+(records.length+1)+' 筆 CSV 引號格式有誤。');
    else field+=c;
  }
  if(quoted) throw Error('CSV 有一段引號未關閉。');
  endRecord();
  const headers=(records.shift()||[]).map(key=>key.trim());
  const keys=fields[kind];
  if(headers.length!==keys.length || keys.some(k=>!headers.includes(k))) throw Error('請使用'+kindName[kind]+' CSV 的欄位格式。\n'+keys.join(','));
  if(!records.length) throw Error('檔案中缺少量測資料。');
  return checkedRows(kind,records.map((record,i)=>{
    if(record.length!==keys.length) throw Error('資料第 '+(i+1)+' 筆應有 '+keys.length+' 欄。');
    return Object.fromEntries(headers.map((key,j)=>[key,record[j]]));
  }));
}
function csvValue(value) {
  const s=String(value);
  return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
}
function toCSV(keys,rows) {
  return keys.join(',')+'\r\n'+rows.map(r=>keys.map(k=>csvValue(r[k])).join(',')).join('\r\n')+'\r\n';
}
function fixedResult(n){
  const [number,power='0']=Math.abs(n).toPrecision(15).split('e');
  const base=number.split('.');
  const digits=base.join('');
  const shift=base[0].length+Number(power);
  const whole=shift<=0?'0':digits.slice(0,shift).padEnd(shift,'0');
  const decimals=('0'.repeat(Math.max(0,-shift))+digits.slice(Math.max(0,shift))).replace(/0+$/,'').padEnd(6,'0');
  return (n<0?'-':'')+whole+'.'+decimals;
}
function fitLine(rows) {
  const active=rows.filter(row=>row.included);
  const count=active.length;
  const fail=error=>({count,error,valid:false,usable:false});
  if(count<2) return fail('請納入至少兩個不同濃度的標準品。');
  const x0=Number(active[0].concentration),y0=Number(active[0].response);
  let dx=0,dy=0,min=x0,max=x0;
  for(const row of active){
    const x=Number(row.concentration);
    min=Math.min(min,x); max=Math.max(max,x);
    dx+=x-x0; dy+=Number(row.response)-y0;
  }
  if(max===min) return fail('已納入的濃度全部相同，請加入另一個濃度。');
  dx/=count; dy/=count;
  let xx=0, xy=0, yy=0;
  for(const row of active) {
    const x=(Number(row.concentration)-x0)-dx, y=(Number(row.response)-y0)-dy;
    xx+=x*x; xy+=x*y; yy+=y*y;
  }
  const slope=xy/xx, intercept=(y0+dy)-slope*(x0+dx);
  if(!Number.isFinite(slope)|| !Number.isFinite(intercept)) return fail('數值範圍過大，請檢查濃度與響應。');
  const predict=x=>slope*Number(x)+intercept;
  const residual=row=>Number(row.response)-predict(row.concentration);
  const concentration=row=>(Number(row.response)-intercept)/slope;
  const sse=active.reduce((sum,row)=>sum+residual(row)**2,0);
  const r2=yy===0?null:1-sse/yy;
  const rmse=Math.sqrt(sse/count);
  const tolerance=4*Number.EPSILON*active.reduce((scale,r)=>Math.max(scale,Math.abs(Number(r.response))),0);
  const usable=slope!==0;
  return {count,valid:true,usable,error:usable?'':'斜率為零，無法反推濃度。請檢查量測值。',
    slope,intercept,r2,rmse,min,max,predict,residual,concentration,tolerance};
}
function makeProject(name,standards=[],unknowns=[]) {
  return {format:'Calibra-1',name,standards,unknowns};
}
function readProject(source) {
  let object;
  try {object=JSON.parse(source)} catch {throw Error('無法解析 JSON，請選取 Calibra 工作檔。')}
  if(object?.format!=='Calibra-1'||typeof object.name!=='string'||!object.name.trim()) throw Error('請開啟由 Calibra 儲存的工作檔（.json）。');
  return makeProject(object.name,checkedRows('std',object.standards),checkedRows('unk',object.unknowns));
}
function demo(){return makeProject('範例分析',parseCSV('std',"id,label,concentration,response,included\r\ns0,Blank,0,0.10,true\r\ns1,A1,10,0.30,true\r\ns2,A1,20,0.50,true\r\ns3,\"B, 30\",30,0.70,true\r\ns4,\"C \"\"40\"\"\",40,0.90,true\r\ns5,\"重測\n50 mg/L\",50,1.45,true\n"),parseCSV('unk',"id,label,response\r\nu01,北側,0.50\r\nu02,北側,0.70\r\nu03,\"QC, \"\"低值\"\"\n第二次\",0.20\n"))}
