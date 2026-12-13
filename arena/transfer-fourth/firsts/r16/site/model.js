export const headers = {
  standards: ['id','label','concentration','response','included'],
  unknowns: ['id','label','response']
};
export const names = {standards:'標準品', unknowns:'未知樣本'};
export const empty = () => ({format:'calibration-v1', name:'未命名分析', standards:[], unknowns:[]});
export function numeric(x) {
  return typeof x==='string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(x.trim()) && Number.isFinite(Number(x));
}

// Preserve the line endings inside quoted fields, including embedded CRLF pairs.
function records(text) {
  const data = text.replace(/^\uFEFF/,'');
  const rows = [];
  let record=[], field='', quoted=false, closed=false;
  function endField() {record.push(field); field='';closed=false;}
  function endRecord() {endField();if(record.length>1 || record[0]!=='')rows.push(record);record=[];}
  for (let i=0;i<data.length;i++) {
    const c=data[i];
    if (quoted){
      if (c==='"') {
        if (data[i+1]==='"') {field+='"';i++;}
        else {quoted=false;closed=true;}
      } else field+=c;
    } else if(c===',')endField();
    else if(c==='\r'||c==='\n') {
      endRecord();if(c==='\r'&&data[i+1]==='\n')i++;
    } else if (closed || (c==='"'&&field.length)) throw Error('第 '+(rows.length+1)+' 筆記錄的引號位置錯誤。');
    else if (c==='"')quoted=true;
    else field+=c;
  }
  if(quoted)throw Error('最後一個引號未成對。');
  endRecord(); return rows;
}
function check(rows, type) {
  const ids=new Set();
  if(!Array.isArray(rows)) throw Error('缺少'+names[type]+'資料。');
  for(const [i,r] of rows.entries()){
    const bad=msg=>{throw Error(names[type]+'第 '+(i+1)+' 筆'+msg+'。');};
    if(typeof r?.id!=='string'||!r.id.trim())bad('缺少 ID');
    if(ids.has(r.id))bad('的 ID 重複（'+r.id+'）');
    ids.add(r.id);
    if(typeof r.label!=='string')bad('缺少標籤');
    if(!numeric(r.response) || (r.original!==undefined&&!numeric(r.original)))bad('的響應不是有效數值');
    if(type==='standards'){
      if(!numeric(r.concentration))bad('的濃度不是有效數值');
      if(typeof r.included!=='boolean')bad('的 included 請填 true 或 false');
    }
  }
  return rows;
}
export function parseCsv(text,type){
  const [keys,...data]=records(text);
  const expected=headers[type];
  const cols=keys?.map(v=>v.trim());
  if(cols?.length!==expected.length||!expected.every(k=>cols.includes(k)))throw Error('請使用'+names[type]+' CSV，第一列為 '+expected.join(',')+'。');
  if(!data.length)throw Error('CSV 缺少量測資料。');
  return check(data.map((row,i)=>{
    if(row.length!==cols.length)throw Error('第 '+(i+1)+' 筆量測資料應有 '+cols.length+' 欄。');
    const item=Object.fromEntries(cols.map((c,j)=>[c,row[j]]));
    if(type==='standards'){
      const bool=item.included.trim().toLowerCase();
      if(['true','false'].includes(bool))item.included=bool==='true';
    }
    return item;
  }),type);
}
export function parseWork(obj){
  if(obj?.format!=='calibration-v1'||typeof obj.name!=='string')throw Error('請選擇由工作台儲存的 JSON 工作檔。');
  check(obj.standards,'standards');check(obj.unknowns,'unknowns');
  return obj;
}
function csvField(v) {
  const s=String(v);
  return /[",\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
}
function decimal(n) {
  // Keep useful significant digits, including sub-microgram values, without exponents.
  const [a,b]=Math.abs(n).toExponential(14).split('e');
  const figures=a.replace('.',''), point=1+Number(b);
  const whole=point<=0?'0':figures.slice(0,point).padEnd(point,'0');
  const frac=(point<=0?'0'.repeat(-point)+figures:figures.slice(point)).replace(/0+$/,'').padEnd(6,'0');
  return (n<0?'-':'')+whole+'.'+frac;
}
export function csv(state,type,fit){
  const cols=[...headers[type]];
  if(type==='unknowns')cols.push('concentration');
  return [cols.join(','),...state[type].map((r,i)=>cols.map(k=>csvField(k==='concentration'&&type==='unknowns'?decimal(fit.results[i]):r[k])).join(','))].join('\r\n')+'\r\n';
}

function sum(rows,fn) {
  let total=0, low=0;
  for(const r of rows){
    const a=fn(r)-low, next=total+a;
    low=(next-total)-a;total=next;
  }
  return total;
}
export function calculate({standards,unknowns}) {
  const a=standards.filter(r=>r.included), n=a.length;
  const problem=message=>({n,message,residuals:[],results:[],canInvert:false,hasLine:false});
  if(n<2)return problem('至少採用兩筆不同濃度的標準品，才能計算校正曲線。');
  const x0=+a[0].concentration,y0=+a[0].response;
  const x=x0+sum(a,r=>r.concentration-x0)/n, y=y0+sum(a,r=>r.response-y0)/n;
  const xx=sum(a,r=>(r.concentration-x)**2);
  if(!xx)return problem('採用的濃度相同，請加入其他濃度的標準品。');
  const yy=sum(a,r=>(r.response-y)**2);
  const slope=sum(a,r=>(r.concentration-x)*(r.response-y))/xx;
  const intercept=y-slope*x;
  if(![slope,intercept,xx,yy].every(Number.isFinite))return problem('量測數值超出可計算範圍。');
  const predict=v=>y+slope*(v-x);
  const residual=r=>r.response-predict(+r.concentration);
  const residuals=standards.map(r=>r.included?residual(r):null);
  const r2=yy?1-sum(a,r=>residual(r)**2)/yy:null;
  let maxIndex=-1, max=0, minX=Infinity,maxX=-Infinity;
  standards.forEach((r,i)=>{
    if(!r.included)return;
    minX=Math.min(minX,+r.concentration);maxX=Math.max(maxX,+r.concentration);
    if(Math.abs(residuals[i])>max){max=Math.abs(residuals[i]);maxIndex=i;}
  });
  const tolerance=Number.EPSILON*16*Math.max(Math.abs(y),Math.sqrt(yy),Math.abs(intercept));
  if(max<=tolerance)maxIndex=-1;
  const results=unknowns.map(r=>slope?(r.response-intercept)/slope:null);
  const canInvert=slope!==0 && results.every(Number.isFinite);
  const message=!slope?'斜率為 0，無法反推濃度。請檢查響應或調整採用點。':!canInvert?'反推結果超出數值範圍。':'';
  return {n,x,y,slope,intercept,r2,predict,residuals,maxIndex,max,minX,maxX,results,canInvert,message,hasLine:true,tolerance};
}
export function display(v, digits=8){
  if(!Number.isFinite(v))return '—';
  if(!v)return '0';
  return String(Number(v.toPrecision(digits)));
}
export function signed(v,fit){
  if(v===null||!Number.isFinite(v))return '—';
  if(Math.abs(v)<=fit.tolerance)return '0.000000';
  const n=Math.abs(v);
  return (v<0?'−':'+')+(n<1e-6||n>=1e5?display(n,6):n.toFixed(6));
}
export function esc(s) {
  return String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
}
