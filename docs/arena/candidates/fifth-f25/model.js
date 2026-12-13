const example = {
  "id": "ac-42",
  "name": "Rotor cover",
  "dimensions": [
    {
      "id": "case",
      "name": "Housing depth",
      "direction": 1,
      "nominal": 32.5,
      "lower": -0.025,
      "upper": 0.05,
      "unit": "mm"
    },
    {
      "id": "spindle",
      "name": "Spindle shoulder",
      "direction": -1,
      "nominal": 31.95,
      "lower": -0.04,
      "upper": 0.03,
      "unit": "mm"
    },
    {
      "id": "thrust",
      "name": "Thrust washer",
      "direction": -1,
      "nominal": 400,
      "lower": -10,
      "upper": 25,
      "unit": "µm"
    },
    {
      "id": "spacer",
      "name": "Cover shim",
      "direction": 1,
      "nominal": 50,
      "lower": -5,
      "upper": 5,
      "unit": "µm"
    }
  ]
}

const UM='µm'
const keys=['nominal','lower','upper']
const factor=u=>u==='mm'?1000:1
const micro=(value,unit)=>Math.round(value*factor(unit))
const inUnit=(value,unit)=>value/factor(unit)
const fmt=(value,unit='mm')=>inUnit(value,unit).toFixed(unit==='mm'?3:0)
const signed=(value,unit)=> (value>0?'+':'')+fmt(value,unit)
const span=row=>micro(row.upper,row.unit)-micro(row.lower,row.unit)
const clone=o=>JSON.parse(JSON.stringify(o))
const validText=s=>typeof s==='string'&&s.trim().length>0
function precise(value,unit){
 if(typeof value!=='number'||!Number.isFinite(value)) return false
 const n=micro(value,unit)
 return Number.isSafeInteger(n)&&inUnit(n,unit)===value
}
function rowProblem(r){
 if(!r||typeof r!=='object'||!validText(r.id))return ['id','Enter a part ID.']
 if(!validText(r.name))return ['name','Enter a part name.']
 if(![1,-1].includes(r.direction))return ['direction','Direction must be 1 or -1.']
 if(!['mm',UM].includes(r.unit))return ['unit','Use mm or µm.']
 for(const key of keys)if(!precise(r[key],r.unit))return [key,'Enter '+(r.unit==='mm'?'a number in 0.001 mm steps.':'whole micrometres.')]
 if(r.nominal<0)return ['nominal','Nominal size must be zero or greater.']
 if(r.lower>r.upper)return ['lower','Lower must be less than or equal to upper.']
 if(micro(r.nominal,r.unit)+micro(r.lower,r.unit)<0)return ['lower','Nominal + lower must be zero or greater.']
}
function assembly(source){
 if(!source||!validText(source.id)||!validText(source.name)||!Array.isArray(source.dimensions))
  throw Error('Use an assembly JSON with a text ID, a name and a dimensions list.')
 const ids=new Set()
 const dimensions=source.dimensions.map((r,index)=>{
  const issue=rowProblem(r)
  const prefix='Dimension '+(index+1)+': '
  if(issue)throw Error(prefix+issue[0]+' — '+issue[1])
  if(ids.has(r.id))throw Error(prefix+'duplicate ID “'+r.id+'”. Use a unique part ID.')
  ids.add(r.id)
  const {id,name,direction,nominal,lower,upper,unit}=r
  return {id,name,direction,nominal,lower,upper,unit}
 })
 return {id:source.id,name:source.name,dimensions}
}
function analyze(a){
 let nominal=0,min=0,max=0,largest=0
 for(const r of a.dimensions){
  const v=micro(r.nominal,r.unit)*r.direction
  const l=micro(r.lower,r.unit)*r.direction
  const h=micro(r.upper,r.unit)*r.direction
  nominal+=v
  min+=v+Math.min(l,h)
  max+=v+Math.max(l,h)
  largest=Math.max(largest,span(r))
 }
 const status=!a.dimensions.length?'No dimensions':min>0?'Clearance':max<0?'Interference':
 min===0&&max===0?'Just touching':min===0?'May touch':max===0?'Interference or touch':'Possible interference'
 return {nominal,min,max,largest,total:max-min,status,mode:min>0?'safe':max<0?'bad':'risk',empty:!a.dimensions.length}
}
function csv(a){
 const g=analyze(a)
 const value=v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':v
 return ['assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm',
   ...a.dimensions.map(r=>[a.id,a.name,r.id,r.name,r.direction,r.nominal,r.lower,r.upper,r.unit,
   fmt(span(r)),fmt(g.nominal),fmt(g.min),fmt(g.max)].map(value).join(','))].join('\r\n')+'\r\n'
}
