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

const fields = ['nominal','lower','upper']
const unitSize = unit => unit === 'mm' ? 1000 : 1
// The shop specifies integer micrometres. Round once, before any subtraction.
const microns = (n,unit) => Math.round(n * unitSize(unit))
const inUnit = (n,unit) => n / unitSize(unit)
const named = v => typeof v === 'string' && v.trim().length > 0
function validValue(value,unit){
  if (!Number.isFinite(value)) return false
  const n = microns(value,unit)
  return Number.isSafeInteger(n) && inUnit(n,unit) === value
}
function issue(d){
  if (!d || !named(d.name)) return ['name','Enter a part name.']
  if (!named(d.id)) return ['id','Enter a part ID.']
  if (![1,-1].includes(d.direction)) return ['direction','Direction must be 1 or -1.']
  if (!['mm','µm'].includes(d.unit)) return ['unit','Use mm or µm.']
  for (const key of fields) {
    if (!validValue(d[key],d.unit)) return [key,'Enter '+key+' as '+(d.unit==='mm'?'a number with up to 3 decimal places.':'a whole number of µm.')]
  }
  if (d.nominal < 0) return ['nominal','Nominal must be zero or positive.']
  if (d.lower > d.upper) return ['lower','Lower must be at or below upper.']
  if (d.nominal < -d.lower) return ['lower','Nominal plus lower must be zero or positive.']
}
function validate(a){
  if (!a || !named(a.id) || !named(a.name)) throw Error('The assembly needs a text ID and name.')
  if (!Array.isArray(a.dimensions)) throw Error('Include a dimensions array in the JSON.')
  const seen=new Set()
  a.dimensions.forEach((d,i)=>{
    const problem=issue(d)
    const label='Dimension '+(i+1)+': '
    if (problem) throw Error(label+problem[1])
    if (seen.has(d.id)) throw Error(label+'Duplicate part ID “'+d.id+'”. Use a unique ID.')
    seen.add(d.id)
  })
  return a
}
function length(d){
  const [n,lo,hi]=fields.map(k=>microns(d[k],d.unit))
  return {nom:n,min:n+lo,max:n+hi,span:hi-lo}
}
function results(a){
  let nom=0,min=0,max=0
  const parts=a.dimensions.map((d,i)=>{
    const bounds=length(d)
    const s=d.direction
    nom+=s*bounds.nom
    min+=s*(s>0 ? bounds.min : bounds.max)
    max+=s*(s>0 ? bounds.max : bounds.min)
    return {d,i,...bounds}
  })
  return {nom,min,max,parts,span:max-min}
}
function assessment({min,max}){
  if (min>0) return ['clear','Always clear']
  if (max<0) return ['danger','Always in interference']
  if (min===0 && max===0) return ['touch','Just touching']
  if (min===0) return ['touch','Clearance or contact']
  if (max===0) return ['danger','Interference or contact']
  return ['danger','Possible interference']
}
function csv(a){
  const {parts,nom,min,max}=results(a)
  const rows=[['assemblyId','assemblyName','id','name','direction',...fields,'unit','span_mm','gap_nominal_mm','gap_min_mm','gap_max_mm']]
  for (const {d,span} of parts) {
    rows.push([a.id,a.name,d.id,d.name,d.direction,...fields.map(key=>d[key]),d.unit,...[span,nom,min,max].map(n=>n/1000)])
  }
  const quote=v=>typeof v==='string' && /[",\r\n]/.test(v) ? '"'+v.replaceAll('"','""')+'"' : String(v)
  return rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n'
}
