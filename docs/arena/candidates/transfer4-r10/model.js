'use strict';
const headers = {
  standards:['id','label','concentration','response','included'],
  unknowns:['id','label','response'],
  results:['id','label','response','concentration']
};
const tableNames = {standards:'標準品',unknowns:'未知樣本'};
const numeric = x=>typeof x==='number' ? Number.isFinite(x)
  : typeof x==='string' && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x.trim()) && Number.isFinite(+x);
const escapeHTML = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt = (x,digits=6)=>{
  if(!Number.isFinite(x))return '—';
  if(x===0)return '0';
  if(Math.abs(x)>=1e7 || Math.abs(x)<10**-digits)return x.toExponential(3);
  return String(+x.toFixed(digits));
};
const signed = (n,d=4)=> (n>0?'+':'')+fmt(n,d);
function parseCSV(text){
  const rows=[];
  let row=[],field='',state='plain';
  text=text.replace(/^\ufeff/,'');
  for(let i=0;i<=text.length;i++){
    const ch=text[i];
    if(state==='quoted'){
      if(ch===undefined) throw Error(`第 ${rows.length+1} 筆資料缺少結尾雙引號。`);
      if(ch!=='"'){field+=ch;continue;}
      if(text[i+1]==='"'){field+='"';i++;continue;}
      state='closed';
    }else if(ch===',' || ch==='\r' || ch==='\n' || ch===undefined){
      row.push(field);
      field='';state='plain';
      if(ch!==','){
        if(row.length>1||row[0]!=='') rows.push(row);
        row=[];
        if(ch==='\r' && text[i+1]==='\n')i++;
      }
    }else if(state==='closed' || ch==='"' && field!==''){
      throw Error(`第 ${rows.length+1} 筆資料的雙引號位置錯誤。`);
    }else if(ch==='"')state='quoted';
    else field+=ch;
  }
  return rows;
}
function validateRows(rows,kind){
  if(!Array.isArray(rows))throw Error('工作檔缺少'+tableNames[kind]+'。');
  const ids=new Set();
  return rows.map((r,i)=>{
    const err = reason=>{ throw Error(`${tableNames[kind]}第 ${i+1} 筆${reason}。`); };
    if(!r||typeof r.id!=='string'||!r.id.trim())err('缺少 ID');
    if(ids.has(r.id))err(`的 ID「${r.id}」重複`);
    ids.add(r.id);
    if(typeof r.label!=='string')err('缺少名稱欄位');
    if(!numeric(r.response))err('的響應值必須是有效數字');
    const row={id:r.id,label:r.label,response:String(r.response).trim()};
    if(kind==='standards'){
      if(!numeric(r.concentration))err('的濃度必須是有效數字');
      const included = String(r.included).trim().toLowerCase();
      if(!['true','false'].includes(included))err('的 included 必須是 true 或 false');
      row.concentration=String(r.concentration).trim();
      row.included=included==='true';
    }
    return row;
  });
}
function readTable(text,kind){
  const lines=parseCSV(text), head=(lines.shift()||[]).map(s=>s.trim());
  const fields=headers[kind];
  if(head.length!==fields.length||!fields.every(k=>head.includes(k))){
    throw Error(`請匯入 UTF-8 CSV，首列欄位應為\n${fields.join(',')}`);
  }
  return validateRows(lines.map((line,i)=>{
    if(line.length!==fields.length)throw Error(`第 ${i+1} 筆欄位數錯誤，應有 ${fields.length} 欄。`);
    return Object.fromEntries(fields.map(k=>[k,line[head.indexOf(k)]]));
  }),kind);
}
function writeCSV(fields,rows){
  const quote = v=>/[",\n\r]/.test(String(v))?`"${String(v).replaceAll('"','""')}"`:String(v);
  return fields.join(',')+'\r\n'+rows.map(r=>fields.map(k=>quote(r[k])).join(',')).join('\r\n')+'\r\n';
}
function regress(all){
  const rows=all.filter(p=>p.included), n=rows.length;
  if(n<2)return {error:'請納入至少兩筆標準品，以建立校正曲線。'};
  const mean=k=>rows.reduce((sum,r)=>sum + +r[k],0)/n;
  const mx=mean('concentration');
  const my=rows.every(p=>+p.response===+rows[0].response)?+rows[0].response:mean('response');
  let xx=0,xy=0,yy=0,xmin=Infinity,xmax=-Infinity;
  for(const r of rows){
    const dx=r.concentration-mx,dy=r.response-my;
    xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;
    xmin=Math.min(xmin,+r.concentration);xmax=Math.max(xmax,+r.concentration);
  }
  if(xmin===xmax||!xx)return {error:'請納入至少兩種不同濃度的標準品。'};
  const slope=xy/xx, intercept=my-slope*mx;
  if(!Number.isFinite(slope)||!Number.isFinite(intercept))return {error:'數值超出可計算範圍，請檢查量測值。'};
  const fitted=x=>my+slope*(x-mx);
  const inverse=y=>slope===0?null:mx+(y-my)/slope;
  let sse=0,max=0;
  const residuals=all.map(p=>{
    if(!p.included)return null;
    const v=p.response-fitted(p.concentration);
    sse+=v*v;max=Math.max(max,Math.abs(v));
    return v;
  });
  const noise=Number.EPSILON*32*Math.max(Math.abs(my),Math.sqrt(yy/n));
  const peak=max>noise?residuals.findIndex(x=>x!==null&&Math.abs(x)===max):-1;
  return {slope,intercept,xmin,xmax,fitted,inverse,residuals,noise,peak,
    rmse:Math.sqrt(sse/n),r2:yy===0?null:1-sse/yy,
    error:slope===0?'斜率為零，請調整標準品以反推濃度。':''};
}
function extrapolated(x,fit){
  const tol=Number.EPSILON*32*Math.max(Math.abs(x),Math.abs(fit.xmin),Math.abs(fit.xmax));
  return x<fit.xmin-tol||x>fit.xmax+tol;
}
function resultDecimal(value){
  if(value===0)return value.toFixed(12);
  const digits=Math.max(12,11-Math.floor(Math.log10(Math.abs(value))));
  return digits<=100?value.toFixed(digits):value.toExponential(14);
}
