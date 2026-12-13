"use strict";
const schemas = {
  standards: ["id","label","concentration","response","included"],
  unknowns: ["id","label","response"]
};
const names = {standards:"標準品", unknowns:"未知樣本"};
const fmt = (n, p=8) => {
  if(n == null || !Number.isFinite(n)) return "—";
  return String(Number(n.toPrecision(p)));
};
function amount(n,min=6,precision=12) {
  if(n==null || !Number.isFinite(n)) return "—";
  if(Math.abs(n)>=1e21) return n.toExponential(precision);
  const small = Math.abs(n) > 0 && Math.abs(n)<0.000001;
  const places = small ? Math.min(100, precision-Math.floor(Math.log10(Math.abs(n)))) : precision;
  const str = n.toFixed(places);
  const [a,b] = str.split(".");
  const fraction = b.replace(/0+$/,"").padEnd(min,"0");
  return a + (fraction ? "."+fraction : "");
}
function display(n){
  if(n == null) return "—";
  if(Math.abs(n)>=1e7 || (n!==0 && Math.abs(n)<1e-5)) return n.toExponential(4);
  return amount(n,2,6);
}
function numberOf(s) {
  const t = String(s).trim();
  if(!/^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(t) || !Number.isFinite(+t)) return null;
  return +t;
}
// Accept CRLF, CR or LF records, keeping line endings in quoted fields verbatim.
function readCSV(text,type) {
  const csv=text.replace(/^\uFEFF/,""), fields=schemas[type], records=[];
  let row=[], column="", quoted=false, closed=false;
  const fail=(msg)=>{throw new Error("第 "+(records.length+1)+" 列"+msg)};
  for(let i=0; i<=csv.length;i++){
    let c=csv[i];
    if(quoted) {
      if(c===undefined) fail("的引號未閉合");
      if(c!=='"') column+=c;
      else if(csv[i+1]==='"'){column+='"';i++}
      else {quoted=false;closed=true}
    } else if(c===undefined || c===',' || c==='\r'|| c==='\n'){
      if(c===','||row.length||column.length||closed) row.push(column);
      column=""; closed=false;
      if(c!==','){
        if(row.length) records.push(row);
        row=[];
        if(c==='\r'&&csv[i+1]==='\n') i++;
      }
    } else if(closed) fail("的引號後有多餘字元");
    else if(c==='"'){
      if(column.length) fail("的引號格式錯誤");
      quoted=true;
    } else column+=c;
  }
  const head=(records.shift()||[]).map(f=>f.trim());
  if(head.length!==fields.length || fields.some(f=>!head.includes(f))) throw Error(names[type]+" CSV 欄位應為 "+fields.join(","));
  if(!records.length) throw Error("CSV 中沒有量測資料");
  const data=records.map((cells,i)=>{
    if(cells.length!==fields.length) throw Error("第 "+(i+2)+" 列欄位數有誤");
    return Object.fromEntries(head.map((field,j)=>[field,cells[j]]));
  });
  return validate(data,type);
}
function validate(data,type){
  const seen=new Set();
  if(!Array.isArray(data)) throw Error("缺少"+names[type]+"資料");
  return data.map((r,i)=>{
    const invalid=(msg)=>{throw Error(names[type]+"第 "+(i+1)+" 筆"+msg)};
    if(typeof r?.id!=="string"||!r.id.trim()) invalid("的 ID 為空白");
    if(seen.has(r.id)) invalid("的 ID 重複");
    seen.add(r.id);
    if(typeof r.label!=="string") invalid("缺少名稱");
    const parsed={id:r.id,label:r.label};
    for(const f of type==="standards"?["concentration","response"]:["response"]){
      if(typeof r[f]!=="string"&&typeof r[f]!=="number" || numberOf(r[f])==null) invalid("的 "+f+" 必須是數字");
      parsed[f]=String(r[f]).trim();
    }
    const original=r.original??parsed.response;
    if(numberOf(original)==null) invalid("的原始響應值有誤");
    parsed.original=String(original);
    if(type==='standards'){
      const b=String(r.included).trim().toLowerCase();
      if(b!=="true"&&b!=="false") invalid("的 included 應填 true 或 false");
      parsed.included=b==="true";
    }
    return parsed;
  });
}
function toCSV(data,type,fit){
  const result=type==="unknowns";
  const fields=result?[...schemas[type],"concentration"]:schemas[type];
  const escape=(v)=>/[",\r\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':String(v);
  return [fields.join(","), ...data.map((r,i)=>fields.map(f=>escape(result&&f==="concentration"?amount(fit.results[i]):r[f])).join(","))].join("\r\n")+"\r\n";
}
function fitData(state){
  const chosen=state.standards.filter(r=>r.included);
  const count=chosen.length;
  const invalid=(message)=>({count,message,results:[],residuals:[],peak:-1});
  if(!state.standards.length) return invalid("匯入標準品後即可擬合");
  if(count<2) return invalid("請納入至少兩筆標準品");
  let low=Infinity,high=-Infinity;
  let avgX=0,avgY=0, n=0;
  for(const row of chosen){
    const x=+row.concentration,y=+row.response;
    low=Math.min(low,x); high=Math.max(high,x);
    ++n;
    avgX+=(x-avgX)/n;
    avgY+=(y-avgY)/n;
  }
  if(low===high) return invalid("請納入至少兩種不同濃度");
  let xx=0,xy=0,yy=0;
  for(const row of chosen){
    const dx=row.concentration-avgX,dy=row.response-avgY;
    xx+=dx*dx; xy+=dx*dy; yy+=dy*dy;
  }
  const slope=xy/xx, intercept=avgY-slope*avgX;
  if(!Number.isFinite(slope)||!Number.isFinite(intercept))return invalid("數值範圍過大，請調整量測單位");
  const line=x=>avgY+slope*(x-avgX);
  let ss=0, peak=-1, max=0;
  const residuals=state.standards.map((r,i)=>{
    if(!r.included) return null;
    const fitted=line(+r.concentration);
    let error=r.response-fitted;
    if(Math.abs(error)<=Number.EPSILON*16*(Math.abs(+r.response)+Math.abs(fitted)+Math.abs(avgY))) error=0;
    ss+=error*error;
    if(Math.abs(error)>max){max=Math.abs(error);peak=i}
    return error;
  });
  const results=state.unknowns.map(r=>{
    if(slope===0) return null;
    const answer=avgX+(r.response-avgY)/slope;
    return Number.isFinite(answer)?answer:null;
  });
  const r2=yy ? Math.min(1,Math.max(0,1-ss/yy)) : null;
  const message=slope===0?"斜率為零，無法反推濃度":results.includes(null)?"計算超出數值範圍":"";
  return {count,slope,intercept,r2,residuals,results,peak,max,low,high,line,message};
}
function empty(name){
  return {name,standards:[],unknowns:[],showUnknown:true,past:[],future:[]};
}
function example(){
  const state=empty("範例分析");
  state.standards=readCSV('id,label,concentration,response,included\r\ns0,Blank,0,0.10,true\r\ns1,A1,10,0.30,true\r\ns2,A1,20,0.50,true\r\ns3,"B, 30",30,0.70,true\r\ns4,"C ""40""",40,0.90,true\r\ns5,"重測\n50 mg/L",50,1.45,true\r\n',"standards");
  state.unknowns=readCSV('id,label,response\r\nu01,北側,0.50\r\nu02,北側,0.70\r\nu03,"QC, ""低值""\n第二次",0.20\r\n',"unknowns");
  return state;
}