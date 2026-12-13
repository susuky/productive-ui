export const fields={
  standards:['id','label','concentration','response','included'],
  unknowns:['id','label','response']
}
export const empty=()=>({version:1,demo:false,standards:[],unknowns:[],undo:[],redo:[],selected:null})
export const validNumber=s=>typeof s==='string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/.test(s.trim()) && Number.isFinite(Number(s))
const fail=message=>{throw new Error(message)}
function validate(rows,kind){
  const ids=new Set()
  rows.forEach((row,i)=>{
    const name='第 '+(i+1)+' 筆'
    if(typeof row?.id!=='string'||!row.id.trim()) fail(name+'缺少 ID。')
    if(ids.has(row.id)) fail(name+'的 ID「'+row.id+'」重複，請改用唯一 ID。')
    ids.add(row.id)
    if(typeof row.label!=='string') fail(name+'缺少名稱欄位。')
    if(!validNumber(row.response)) fail(name+'（'+row.id+'）的 response 須為數字。')
    if(kind==='standards'){
      if(!validNumber(row.concentration)) fail(name+'（'+row.id+'）的 concentration 須為數字。')
      if(typeof row.included!=='boolean') fail(name+'（'+row.id+'）的 included 請填 true 或 false。')
    }
  })
  return rows
}
export function work(text){
  let d
  try{ d=JSON.parse(text) }catch{fail('無法讀取 JSON，請選擇完整工作檔。')}
  if(d?.version!==1 || !Array.isArray(d.standards)|| !Array.isArray(d.unknowns)) fail('請選擇從校正曲線工作台儲存的 JSON 工作檔。')
  for(const k of Object.keys(fields))validate(d[k],k)
  for(const op of ['undo','redo']){
    const stack=d[op]??=[]
    if(!Array.isArray(stack)||stack.some(a=>!a||!Object.hasOwn(fields,a.kind)||!d[a.kind].some(r=>r.id===a.id)||
      !(a.field==='response'? validNumber(a.before)&&validNumber(a.after):a.field==='included'&&a.kind==='standards'&&typeof a.before==='boolean'&&typeof a.after==='boolean'))) fail('工作檔中的修改紀錄有誤。')
  }
  if(!d.selected || !Object.hasOwn(fields,d.selected.kind)||!d[d.selected.kind].some(r=>r.id===d.selected.id))d.selected=null
  return d
}
// Preserve quoted newlines verbatim, independent of the record delimiter.
export function parseCSV(text,kind){
  const table=[]
  let row=[],s='',quoted=false,closed=false
  const endField=()=>{row.push(s);s='';closed=false}
  const endRow=()=>{if(row.length||s!==''||closed){endField();table.push(row);row=[]}}
  text=text.replace(/^\uFEFF/,'')
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(quoted){
      if(c!=='"')s+=c
      else if(text[i+1]==='"'){s+='"';i++}
      else{closed=true;quoted=false}
    }else if(c===',')endField()
    else if(c==='\r'||c==='\n'){
      endRow()
      if(c==='\r'&&text[i+1]==='\n')i++
    }else if(c==='"'&&!s&&!closed)quoted=true
    else if(c==='"'||closed)fail('第 '+table.length+' 筆的雙引號格式錯誤。')
    else s+=c
  }
  if(quoted)fail('請補上欄位結尾的雙引號。')
  endRow()
  const cols=table.shift()?.map(f=>f.trim())
  const header=fields[kind]
  if(!cols || cols.length!==header.length||!header.every(f=>cols.includes(f)))fail('欄位應為 '+header.join(',')+'。')
  if(!table.length)fail('請在欄位名稱下加入量測資料。')
  return validate(table.map((cells,i)=>{
    if(cells.length!==cols.length)fail('第 '+(i+1)+' 筆須有 '+cols.length+' 個欄位。')
    const row=Object.fromEntries(cols.map((f,j)=>[f,cells[j]]))
    if(kind==='standards'){
      const yes=row.included.trim().toLowerCase()
      if(['true','false'].includes(yes))row.included=yes==='true'
    }
    return row
  }),kind)
}
const quote=v=>/[",\r\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v)
function decimal(x){
  // Preserve small signals and retain extra significant digits for downstream use.
  if(Math.abs(x)>=1e21)return x.toLocaleString('en-US',{useGrouping:false,minimumFractionDigits:6})
  const digits=x===0?6:Math.max(6,Math.min(100,11-Math.floor(Math.log10(Math.abs(x)))))
  return x.toFixed(digits)
}
export function csv(data,kind,fit){
  const cols=[...fields[kind]]
  if(kind==='unknowns')cols.push('concentration')
  return [cols.join(','),...data[kind].map(r=>cols.map(f=>quote(kind==='unknowns'&&f==='concentration'?decimal(fit.inverse(r.response)):r[f])).join(','))].join('\r\n')+'\r\n'
}
export function model(rows){
  const included=rows.filter(r=>r.included)
  const n=included.length
  if(n<2)return {n,error:rows.length?'請納入至少兩筆不同濃度的標準品。':'匯入標準品後即可擬合。'}
  const xs=included.map(r=>Number(r.concentration))
  const ys=included.map(r=>Number(r.response))
  const mean=a=>a[0]+a.reduce((sum,x)=>sum+(x-a[0]),0)/n
  const x=mean(xs),y=mean(ys)
  let xx=0,xy=0,yy=0,low=Infinity,high=-Infinity
  for(let i=0;i<n;i++){
    const dx=xs[i]-x,dy=ys[i]-y
    xx+=dx*dx;xy+=dx*dy;yy+=dy*dy
    low=Math.min(low,xs[i]);high=Math.max(high,xs[i])
  }
  if(!xx)return {n,error:'請納入至少兩種不同的濃度。'}
  const slope=xy/xx,intercept=y-slope*x
  if(!isFinite(slope)||!isFinite(intercept))return {n,error:'數值超出可計算範圍，請調整單位。'}
  const predict=c=>slope*c+intercept
  const residual=r=>Number(r.response)-predict(Number(r.concentration))
  const rss=included.reduce((sum,r)=>sum+residual(r)**2,0)
  const r2=yy?Math.max(0,1-rss/yy):null
  const inverse=response=>{
    const delta=Number(response)-intercept
    // Near the intercept a subtraction can leave machine round-off for a true blank.
    return Math.abs(delta)<=Number.EPSILON*Math.abs(intercept)*2 ? 0 : delta/slope
  }
  return {n,slope,intercept,predict,residual,r2,inverse,low,high}
}
export const fmt=(x,d=6)=>x==null||!Number.isFinite(x)?'—':(x!==0&&(Math.abs(x)<10**-d||Math.abs(x)>=1e7)?x.toExponential(4):String(Number(x.toFixed(d))))
export const signed=(value,unit=1)=>{
  if(value==null)return '—'
  if(Math.abs(value)<1e-14*unit)return '0.000000'
  return (value>0?'+':'−')+(Math.abs(value)<1e-6||Math.abs(value)>=1e6?fmt(Math.abs(value)):Math.abs(value).toFixed(6))
}

