export const STD = 'standards', UNK = 'unknowns'
const columns = { standards:['id','label','concentration','response','included'], unknowns:['id','label','response'] }
export const isNumber = v => /^(?:[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)$/i.test(String(v).trim()) && Number.isFinite(+v)
export function validate(type, rows){
 if(!Array.isArray(rows)) throw Error('工作檔缺少量測資料')
 const ids = new Set()
 rows.forEach((d,index)=>{
  const line = '第 '+(index+1)+' 筆'
  if(!d || typeof d.id!=='string'||!d.id.trim()||typeof d.label!=='string') throw Error(line+' 需要 ID 和名稱欄位')
  if(ids.has(d.id)) throw Error('ID '+d.id+' 重複，請為每一筆設定唯一 ID')
  ids.add(d.id)
  if(!isNumber(d.response)) throw Error(d.id+' 的響應需要有限數值')
  if(type===STD) {
   if(!isNumber(d.concentration)) throw Error(d.id+' 的濃度需要有限數值')
   if(typeof d.included!=='boolean') throw Error(d.id+' 的 included 請填 true 或 false')
  }
 })
 return rows
}

// Parse records without normalizing newlines embedded in quoted fields.
export function parse(text){
 text=text.replace(/^\ufeff/,'')
 let records=[],row=[],field='',quoted=false,closed=false
 for(let i=0;i<=text.length;i++){
  const c=text[i]
  if(quoted){
   if(c===undefined)throw Error('有未關閉的雙引號')
   if(c!=='"'){field+=c;continue}
   if(text[i+1]==='"'){field+='"';i++;continue}
   quoted=false;closed=true;continue
  }
  if(c===','||c==='\n'||c==='\r'||c===undefined){
   row.push(field);field='';closed=false
   if(c!==','){
    if(row.length>1||row[0]!=='')records.push(row)
    row=[]
    if(c==='\r' && text[i+1]==='\n')i++
   }
  } else if(!closed && c==='"' && !field)quoted=true
  else if(closed||c==='"')throw Error('第 '+(records.length+1)+' 列的雙引號格式有誤')
  else field+=c
 }
 const names = records.shift()?.map(n=>n.trim())||[]
 const type = Object.keys(columns).find(k=>columns[k].length===names.length && columns[k].every(n=>names.includes(n)))
 if(!type)throw Error('欄名不符。請依下方範例的 CSV 格式匯入')
 if(!records.length)throw Error('CSV 只有欄名，請加入量測資料')
 const rows=records.map((fields,i)=>{
  if(fields.length!==names.length) throw Error('第 '+(i+1)+' 筆欄位數不符')
  const row=Object.fromEntries(names.map((n,j)=>[n,fields[j]]))
  if(type===STD){
   const flag=row.included.trim().toLowerCase()
   if(flag==='true'||flag==='false')row.included=flag==='true'
  }
  return row
 })
 return [type,validate(type,rows)]
}
const escapeField=v=>/[",\n\r]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v)
export function csv(rows,type,fit){
 const names = type===STD ? columns.standards : [...columns.unknowns,'concentration']
 return [names.join(','),...rows.map(d=>names.map(k=>{
  if(k==='concentration'&&type===UNK){
   const x=fit.invert(d.response)
   if(!Number.isFinite(x))throw Error('無法計算 '+d.id+' 的濃度')
   return x!==0 && Math.abs(x)<1e-6 ? x.toExponential(14) : x.toFixed(12)
  }
  return escapeField(d[k])
 }).join(','))].join('\r\n')+'\r\n'
}
export function regress(standards){
 const active=standards.filter(d=>d.included)
 const n=active.length
 const bad=issue=>({n,issue,residuals:[],invert:()=>null})
 if(n<2)return bad('請納入至少兩個不同濃度的標準品')
 const x0=+active[0].concentration,y0=+active[0].response
 const meanX=x0+active.reduce((s,r)=>s+(+r.concentration-x0),0)/n
 const meanY=y0+active.reduce((s,r)=>s+(+r.response-y0),0)/n
 let xx=0,yy=0,xy=0
 for(const d of active){
  const x=d.concentration-meanX,y=d.response-meanY
  xx+=x*x;yy+=y*y;xy+=x*y
 }
 if(xx===0)return bad('請納入不同濃度的標準品')
 const slope=xy/xx, intercept=meanY-slope*meanX
 if(!Number.isFinite(slope)||!Number.isFinite(intercept))return bad('數值超出計算範圍，請調整量測單位')
 const predict=x=>slope*x+intercept
 const residuals=standards.map(d=>d.included?d.response-predict(d.concentration):null)
 const error=residuals.reduce((s,r)=>s+r*r,0)
 const r2=yy===0?null:Math.max(0,1-error/yy)
 const invert=y=>slope?(y-intercept)/slope:null
 const low=active.reduce((v,d)=>Math.min(v,+d.concentration),Infinity)
 const high=active.reduce((v,d)=>Math.max(v,+d.concentration),-Infinity)
 const outside=x=>x<low-1e-12*(high-low)||x>high+1e-12*(high-low)
 const peak=residuals.reduce((j,r,i)=> Math.abs(r)>Math.max(Math.abs(residuals[j]||0),Math.max(1,Math.abs(meanY))*1e-13)?i:j,-1)
 return {n,slope,intercept,residuals,r2,predict,invert,low,high,outside,peak,issue:slope?'':'斜率為 0，請檢查標準品響應以回推濃度'}
}
export function summary(w,f){
 return {type:'Calibra',...w,analysis:{method:'OLS',x:'mg/L',y:'AU',slope:f.slope??null,intercept:f.intercept??null,rSquared:f.r2??null,residuals:f.residuals,results:w.unknowns.map(d=>({id:d.id,concentration:f.invert(d.response)}))}}
}
export function restore(raw){
 let w
 try { w=JSON.parse(raw) } catch {throw Error('請選擇有效的 JSON 工作檔')}
 if(w?.type!=='Calibra'||typeof w.name!=='string')throw Error('請選擇 Calibra 工作檔')
 const standards=validate(STD,w.standards),unknowns=validate(UNK,w.unknowns)
 const selection=[STD,UNK].includes(w.selection?.kind)&&w[w.selection.kind].some(row=>row.id===w.selection.id)?w.selection:null
 return {name:w.name,standards,unknowns,selection}
}
export const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const fmt=(v,dp=6)=>!Number.isFinite(v)?'—':Math.abs(v)>=1e7||Math.abs(v)>0&&Math.abs(v)<10**-dp?v.toExponential(3):String(+v.toFixed(dp))
export const result=v=>!Number.isFinite(v)?'—':Math.abs(v)>=1e6||Math.abs(v)>0&&Math.abs(v)<1e-6?v.toExponential(4):v.toFixed(6)
export const signed=v=>!Number.isFinite(v)?'—':Math.abs(v)<1e-14?'0.0000':(v<0?'−':'+')+(Math.abs(v)<.0001?Math.abs(v).toExponential(1):Math.abs(v).toFixed(4))

