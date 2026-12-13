"use strict";
const headers = {
  standards:['id','label','concentration','response','included'],
  unknowns:['id','label','response']
};
const isNumber = v => typeof v === 'string' && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim()) && Number.isFinite(Number(v));
function validate(rows,kind) {
  const seen=new Set();
  if(!Array.isArray(rows))throw Error("工作檔缺少量測資料。");
  for(const [index,row] of rows.entries()){
    const error = msg => {throw Error('第 '+(index+1)+' 筆資料'+msg)};
    if(!row || typeof row.id!=='string'|| !row.id.trim())error('缺少 ID。');
    if(seen.has(row.id)) error('的 ID「'+row.id+'」重複。請使用不同的 ID。');
    seen.add(row.id);
    if(typeof row.label!=='string')error('缺少標籤欄位。');
    if(!isNumber(row.response))error('的反應值須為數字。');
    if(kind==='standards'){
      if(!isNumber(row.concentration))error('的濃度須為數字。');
      if(typeof row.included!=='boolean')error('的 included 請填 true 或 false。');
    }
  }
  return rows;
}
function csvData(text,kind) {
  const raw=text.replace(/^\uFEFF/,'');
  const lines=[];
  let row=[],cell='',quoted=false,ended=false;
  for(let i=0; i<=raw.length; i++){
    const c=raw[i];
    if(quoted){
      if(c===undefined) throw Error('第 '+(lines.length+1)+' 列缺少結尾引號。');
      if(c==='"'){
        if(raw[i+1]==='"'){cell+='"'; i++;}
        else {quoted=false; ended=true;}
      } else cell+=c;
    }else if(c===',' || c==='\r' || c==='\n' || c===undefined){
      row.push(cell);
      cell=''; ended=false;
      if(c!==','){
        if(row.length>1 || row[0].trim())lines.push(row);
        if(c==='\r' && raw[i+1]==='\n')i++;
        row=[];
      }
    }else if(c==='"' && !cell && !ended) quoted=true;
    else if(c==='"'||ended)throw Error('第 '+(lines.length+1)+' 列的引號格式有誤。');
    else cell+=c;
  }
  const fields=(lines.shift()||[]).map(s=>s.trim());
  const required=headers[kind];
  if(fields.length!==required.length || required.some(k=>!fields.includes(k)))throw Error('請使用欄位 '+required.join(', '));
  if(!lines.length)throw Error("請在欄名下加入量測資料。");
  return validate(lines.map((cells,i)=>{
    if(cells.length!==fields.length)throw Error('第 '+(i+1)+' 筆資料欄數有誤。標籤含逗號或換行時請用雙引號包住。');
    const r=Object.fromEntries(fields.map((k,j)=>[k,cells[j]]));
    if(kind==='standards' && /^(true|false)$/i.test(r.included.trim()))r.included=r.included.trim().toLowerCase()==='true';
    return r;
  }),kind);
}
function csvString(rows,kind,fit) {
  const fields=kind==='results'?[...headers.unknowns,'concentration']:headers.standards;
  function quote(val){
    const v=String(val);
    return /[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  }
  return [fields.join(','),...rows.map(row=>fields.map(k=>{
    if(k==='concentration' && kind==='results'){
      const x=fit.invert(row);
      return Math.abs(x)<1e-7 && x!==0? x.toExponential(14) : x.toFixed(12);
    }
    return quote(row[k]);
  }).join(','))].join('\r\n')+'\r\n';
}
function regress(rows) {
  const active=rows.filter(d=>d.included), n=active.length;
  if(n<2)return {n,error:"至少要納入兩筆標準品。"};
  const mean=k=>active.reduce((acc,r)=>acc+(+r[k]- +active[0][k]),0)/n + +active[0][k];
  const mx=mean('concentration'),my=mean('response');
  let xx=0,xy=0,yy=0;
  for(const r of active){
    const dx=+r.concentration-mx,dy=+r.response-my;
    xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;
  }
  if(!xx)return {n,error:"請納入兩種以上的標準品濃度。"};
  const slope=xy/xx,intercept=my-slope*mx;
  if(!Number.isFinite(slope)||!Number.isFinite(intercept))return {n,error:"量測值超出計算範圍，請檢查單位。"};
  const predict=x=>my+slope*(x-mx);
  const residual=r=> +r.response-predict(+r.concentration);
  const invert=r=>(+r.response-intercept)/slope;
  const r2=yy===0?null:1-active.reduce((sum,r)=>sum+residual(r)**2,0)/yy;
  const largest=active.reduce((a,b)=>Math.abs(residual(b))>Math.abs(residual(a))?b:a);
  return {n,slope,intercept,predict,residual,invert,r2,largest,problem:slope===0?'斜率為零，請檢查標準品反應值。':''};
}
const example = {"standards": "id,label,concentration,response,included\r\ns0,Blank,0,0.10,true\r\ns1,A1,10,0.30,true\r\ns2,A1,20,0.50,true\r\ns3,\"B, 30\",30,0.70,true\r\ns4,\"C \"\"40\"\"\",40,0.90,true\r\ns5,\"重測\n50 mg/L\",50,1.45,true\n", "unknowns": "id,label,response\r\nu01,北側,0.50\r\nu02,北側,0.70\r\nu03,\"QC, \"\"低值\"\"\n第二次\",0.20\n"};
