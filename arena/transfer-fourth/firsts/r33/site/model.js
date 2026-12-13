'use strict';
const stdKeys=['id','label','concentration','response','included'];
const sampleKeys=['id','label','response'];
const resultKeys=[...sampleKeys,'concentration'];
const headers={standards:stdKeys,unknowns:sampleKeys};
const kindName={standards:'標準品',unknowns:'未知樣本'};
const numberPattern=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
function numeric(s){
 return typeof s==='string' && numberPattern.test(s.trim()) && Number.isFinite(+s);
}
function csvRows(source){
 const rows=[];let row=[],cell='',quoted=false,closed=false,started=false;
 const endCell=()=>{row.push(cell);cell='';closed=false;started=false};
 const endRow=()=>{endCell(); if(row.length>1||row[0]!=='')rows.push(row);row=[]};
 const text=source.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){
  let ch=text[i];
  if(quoted){
   if(ch==='"'){
    if(text[i+1]==='"'){cell+='"';i++}
    else {quoted=false;closed=true}
   } else cell+=ch;
  }else if(ch===',')endCell();
  else if(ch==='\r'||ch==='\n'){
   if(ch==='\r'&&text[i+1]==='\n')i++;
   endRow();
  } else if(ch==='"'&&!started){quoted=true;started=true}
  else if(closed||ch==='"')throw Error('第 '+(rows.length+1)+' 筆的雙引號位置錯誤。');
  else {cell+=ch;started=true}
 }
 if(quoted)throw Error('第 '+(rows.length+1)+' 筆缺少結尾雙引號。');
 if(row.length||started)endRow();
 return rows;
}
function validate(rows,kind){
 const seen=new Set();
 if(!Array.isArray(rows))throw Error('缺少'+kindName[kind]+'資料。');
 for(const [i,r] of rows.entries()){
  const fail=msg=>{throw Error(kindName[kind]+'第 '+(i+1)+' 筆'+msg)};
  if(!r||typeof r.id!=='string'||!r.id.trim())fail('缺少 ID。');
  if(seen.has(r.id))fail('的 ID「'+r.id+'」重複。');
  seen.add(r.id);
  if(typeof r.label!=='string')fail('缺少 label。');
  if(!numeric(r.response))fail('的 response 需要是數值。');
  if(kind==='standards'){
   if(!numeric(r.concentration))fail('的 concentration 需要是數值。');
   if(typeof r.included!=='boolean')fail('的 included 需要是 true 或 false。');
  }
 }
 return rows;
}
function readCSV(source){
 let [head,...rows]=csvRows(source);
 let cols=(head||[]).map(h=>h.trim());
 let kind=Object.keys(headers).find(key=>headers[key].length===cols.length&&headers[key].every(k=>cols.includes(k)));
 if(!kind)throw Error('欄名不符。請使用下方範本的第一列。');
 if(!rows.length)throw Error('請在欄名下方加入至少一筆量測資料。');
 const result=rows.map((cells,i)=>{
  if(cells.length!==cols.length)throw Error('第 '+(i+1)+' 筆應有 '+cols.length+' 欄。');
  let r=Object.fromEntries(cols.map((k,j)=>[k,cells[j]]));
  if(kind==='standards'&&/^(true|false)$/i.test(r.included.trim()))r.included=r.included.trim().toLowerCase()==='true';
  return r;
 });
 return [kind,validate(result,kind)];
}
function toCSV(rows,keys){
 function quote(x){let t=String(x);return /[",\r\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t}
 return [keys.join(','),...rows.map(row=>keys.map(k=>quote(row[k])).join(','))].join('\r\n')+'\r\n';
}
function precise(x,min=6){
 if(!Number.isFinite(x))return '—';
 if(Math.abs(x)>=1e21||x===0)return x===0?'0.'+'0'.repeat(min):String(x);
 let digits=Math.max(min,Math.min(100,14-Math.floor(Math.log10(Math.abs(x)))));
 let [a,b]=x.toFixed(digits).split('.');
 return a+'.'+b.slice(0,min)+b.slice(min).replace(/0+$/,'');
}
function concise(x,digits=6){
 if(!Number.isFinite(x))return '—';
 return String(+x.toPrecision(digits));
}
function measure(x,sign=false){
 if(!Number.isFinite(x))return '—';
 const a=Math.abs(x);
 let v=(a>=1e6||(a<.000001&&a!==0))?a.toExponential(5):a.toFixed(6);
 return (x<0?'−':sign&&x>0?'+':'')+v;
}
function regress(rows){
 let used=rows.filter(s=>s.included),n=used.length;
 if(n<2)return {n,error:'請納入至少兩個不同濃度的標準品。'};
 const x0=+used[0].concentration,y0=+used[0].response;
 const mx=x0+used.reduce((a,r)=>a+(+r.concentration-x0),0)/n;
 const my=y0+used.reduce((a,r)=>a+(+r.response-y0),0)/n;
 let xx=0,xy=0,yy=0;
 for(let r of used){
  const dx=+r.concentration-mx,dy=+r.response-my;
  xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;
 }
 if(!xx)return {n,error:'納入的標準品濃度相同，請加入其他濃度。'};
 const slope=xy/xx;
 const clean=(x,scale)=>Math.abs(x)<=Number.EPSILON*8*Math.abs(scale)?0:x;
 const intercept=clean(my-slope*mx,Math.abs(my)+Math.abs(slope*mx));
 if(!Number.isFinite(slope)||!Number.isFinite(intercept))return {n,error:'量測值超出可計算範圍。'};
 const predict=x=>my+slope*(x-mx);
 const residual=r=>clean(+r.response-predict(+r.concentration),Math.abs(+r.response)+Math.abs(my)+Math.abs(slope*(+r.concentration-mx)));
 const inverse=y=>slope?clean((+y-intercept)/slope,(Math.abs(+y)+Math.abs(intercept))/Math.abs(slope)):null;
 const residuals=used.map(residual);
 const r2=yy?1-residuals.reduce((sum,e)=>sum+e*e,0)/yy:null;
 const extreme=used.reduce((a,r)=>Math.abs(residual(r))>Math.abs(residual(a))?r:a);
 const xs=used.map(r=>+r.concentration);
 const min=xs.reduce((a,b)=>Math.min(a,b)),max=xs.reduce((a,b)=>Math.max(a,b));
 return {slope,intercept,predict,residual,inverse,n,r2,min,max,extreme:residual(extreme)!==0?extreme:null};
}
function fresh(title='未命名分析'){return {title,standards:[],unknowns:[],selection:null}}
function demonstration(){
 let data=fresh('示範分析');
 for(let source of example){let [kind,rows]=readCSV(source);data[kind]=rows}
 return data;
}
const example=["id,label,concentration,response,included\r\ns0,Blank,0,0.10,true\r\ns1,A1,10,0.30,true\r\ns2,A1,20,0.50,true\r\ns3,\"B, 30\",30,0.70,true\r\ns4,\"C \"\"40\"\"\",40,0.90,true\r\ns5,\"重測\n50 mg/L\",50,1.45,true\n", "id,label,response\r\nu01,北側,0.50\r\nu02,北側,0.70\r\nu03,\"QC, \"\"低值\"\"\n第二次\",0.20\n"];
