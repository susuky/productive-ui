export const standards = 'standards', unknowns = 'unknowns'
export const names = {standards:'標準品',unknowns:'未知樣本'}
const keys = {
  standards: ['id','label','concentration','response','included'],
  unknowns: ['id','label','response']
}
export const schema = kind => keys[kind].join(',')
export function numeric(v) {
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(String(v).trim()) && Number.isFinite(+v)
}
function clean(rows, kind) {
  if (!Array.isArray(rows)) throw Error('缺少'+names[kind]+'資料。')
  const seen = new Set()
  return rows.map((r,i)=>{
    const error = msg => {throw Error(names[kind]+'第 '+(i+1)+' 筆'+msg)}
    if (typeof r?.id !== 'string' || !r.id.trim()) error('缺少 ID。')
    if (seen.has(r.id)) error('的 ID「'+r.id+'」重複。')
    seen.add(r.id)
    if (typeof r.label !== 'string') error('缺少 label 欄。')
    const result = {id:r.id,label:r.label}
    for (let prop of ['concentration','response']) {
      if (prop==='concentration' && kind===unknowns) continue
      if (!['string','number'].includes(typeof r[prop]) || !numeric(r[prop])) error('的 '+prop+' 需填入數字。')
      result[prop] = String(r[prop]).trim()
    }
    if (kind===standards) {
      const v = String(r.included).trim().toLowerCase()
      if (!['true','false'].includes(v)) error('的 included 應為 true 或 false。')
      result.included = v==='true'
    }
    return result
  })
}
function parse(text) {
  text=text.replace(/^\uFEFF/,'')
  const rows=[]
  let row=[],field='',quoted=false,atEnd=false
  for(let i=0;i<=text.length;i++){
    let c=text[i]
    if (quoted) {
      if (c===undefined) throw Error('CSV 最後一個引號尚未閉合。')
      if (c!=='"') field+=c
      else if (text[i+1]==='"'){field+='"';i++}
      else {quoted=false;atEnd=true}
    } else if(c===','||c==='\r'||c==='\n'||c===undefined) {
      if (c===','||row.length||field!==''||atEnd) row.push(field)
      field='';atEnd=false
      if (c!==',') {
        if (row.length) rows.push(row)
        row=[]
        if (c==='\r' && text[i+1]==='\n') i++
      }
    } else if(c==='"' && !field && !atEnd) quoted=true
    else if (atEnd || c==='"') throw Error('CSV 第 '+(rows.length+1)+' 筆引號格式有誤。')
    else field+=c
  }
  return rows
}
export function readCSV(text,kind) {
  const [header,...rows]=parse(text)
  if (header?.map(v=>v.trim()).join(',')!==schema(kind) || header.length!==keys[kind].length)
    throw Error('請選擇'+names[kind]+' CSV，首列應為 '+schema(kind)+'。')
  if (!rows.length) throw Error('CSV 只有欄位名稱，請加入量測資料。')
  return clean(rows.map((row,i)=>{
    if (row.length!==header.length) throw Error('資料第 '+(i+1)+' 筆欄位數量有誤。')
    return Object.fromEntries(keys[kind].map((k,j)=>[k,row[j]]))
  }),kind)
}
export function fit(rows) {
  const included=rows.filter(r=>r.included)
  const n=included.length
  if(n<2) return {n,error:'請至少納入兩筆標準品。'}
  const xs=included.map(r=>+r.concentration), ys=included.map(r=>+r.response)
  const sum=a=>a.reduce((s,t)=>s+t,0)
  const mean=a=>a[0]+sum(a.map(x=>x-a[0]))/n
  const mx=mean(xs), my=mean(ys)
  let xx=0,xy=0,yy=0
  for (let i=0;i<n;i++) {
    let x=xs[i]-mx,y=ys[i]-my
    xx+=x*x; xy+=x*y; yy+=y*y
  }
  if (!xx) return {n,error:'請納入至少兩種不同濃度的標準品。'}
  const slope=xy/xx, intercept=my-slope*mx
  if (![slope,intercept,xx,yy].every(Number.isFinite)) return {n,error:'數值超出計算範圍，請調整量測單位。'}
  const r2=yy ? Math.min(1,(xy/xx)*(xy/yy)) : null
  const line=x=>my+slope*(x-mx)
  const residuals=rows.map(r=>r.included ? +r.response-line(+r.concentration) : null)
  const invert=response=>{
    if(slope===0) return null
    const x=mx+(+response-my)/slope
    return Number.isFinite(x)?x:null
  }
  return {n,slope,intercept,mx,my,r2,invert,line,residuals}
}
export function pick(state) {
  const f=fit(state.standards)
  let i=0
  if (f.residuals) f.residuals.forEach((r,j)=>{if(Math.abs(r)>Math.abs(f.residuals[i]) || f.residuals[i]===null)i=j})
  const kind=state.standards.length ? standards : unknowns
  return state[kind].length ? {kind,id:state[kind][i].id} : null
}
export function analysis(name, data={standards:[],unknowns:[]}) {
  let s={name,standards:clean(data.standards,standards),unknowns:clean(data.unknowns,unknowns)}
  const sel=data.selection
  s.selection=sel && [standards,unknowns].includes(sel.kind) && s[sel.kind].some(r=>r.id===sel.id) ? {kind:sel.kind,id:sel.id} : pick(s)
  return s
}
export function openWork(text) {
  let data
  try {data=JSON.parse(text.replace(/^\uFEFF/,''))} catch {throw Error('請選擇由工作台儲存的 JSON 工作檔。')}
  if(data?.format!=='calibration/1'||typeof data.name!=='string')throw Error('請選擇校正曲線工作檔。')
  return analysis(data.name,data)
}
export function saveWork(state) {
  const f=fit(state.standards)
  return JSON.stringify({format:'calibration/1',...state,fit:f,results:state.unknowns.map(r=>({id:r.id,concentration:f.invert?.(r.response)??null}))},null,2)
}
function decimal(x){
  if (x===null || !Number.isFinite(x)) throw Error('請先取得可反推濃度的擬合線。')
  const [mant,exp]=Math.abs(x).toExponential(14).split('e')
  const digits=mant.replace('.',''), pos=+exp+1
  let val=pos<1?'0.'+'0'.repeat(-pos)+digits : digits.padEnd(pos,'0').slice(0,pos)+'.'+digits.slice(pos)
  const [a,b]=val.split('.')
  return (x<0?'-':'')+a+'.'+b.replace(/0+$/,'').padEnd(6,'0')
}
const quote=v=>/[",\r\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':String(v)
export function exportCSV(state, kind) {
  const f=fit(state.standards), cols=[...keys[kind]]
  if(kind===unknowns) cols.push('concentration')
  const lines=state[kind].map(row=>cols.map(k=>quote(kind===unknowns && k==='concentration' ? decimal(f.invert?.(row.response)):row[k])).join(','))
  return [cols.join(','),...lines].join('\r\n')+'\r\n'
}
