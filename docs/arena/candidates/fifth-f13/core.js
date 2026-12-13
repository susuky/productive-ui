'use strict'
const MM='mm', UM='µm'
const dataKeys=['nominal','lower','upper']
const titleCase=s=>s[0].toUpperCase()+s.slice(1)
function microns(raw,unit){
  const s=String(raw).trim()
  if(!s || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) throw Error('Enter a number.')
  const [digits,exp]=s.toLowerCase().replace(/^[+-]/,'').split('e')
  const [whole,fraction='']=digits.split('.')
  const places=(unit===MM?3:0)+Number(exp||0)-fraction.length
  let significant=(whole+fraction).replace(/^0+/,'')
  if(!significant) return 0n
  if(places<0) {
    if(-places>=significant.length || /[1-9]/.test(significant.slice(places))) throw Error(unit===MM?'Use up to 3 decimal places in mm.':'Use whole µm.')
    significant=significant.slice(0,places)
  }
  if(significant.length+Math.max(0,places)>16) throw Error('Value is too large.')
  const value=BigInt(significant+'0'.repeat(Math.max(0,places)))*(s.startsWith('-')?-1n:1n)
  if(value>9007199254740991n||value< -9007199254740991n)throw Error('Value is too large.')
  return value
}
function fmt(x,u=MM,fixed=false) {
  if(u===UM) return x.toString()
  const n=x<0?-x:x
  const s=(x<0?'-':'')+(n/1000n)+'.'+String(n%1000n).padStart(3,'0')
  return fixed?s:s.replace(/\.?0+$/,'')
}
function numeric(raw,unit){
  const v=microns(raw,unit)
  const n=Number(fmt(v,unit))
  if(microns(n,unit)!==v) throw Error('Value is too large for this unit.')
  return n
}
function inspect(d){
  const [nom,lo,hi]=dataKeys.map(k=>microns(d[k],d.unit))
  if(nom<0) throw Error('Nominal must be zero or greater.')
  if(lo>hi) throw Error('Lower deviation must be ≤ upper deviation.')
  if(nom+lo<0) throw Error('Nominal + lower deviation must be zero or greater.')
  return d.direction===1 ? {nom,min:nom+lo,max:nom+hi,span:hi-lo} : {nom:-nom,min:-nom-hi,max:-nom-lo,span:hi-lo}
}
const nonblank=x=>typeof x==='string' && !!x.trim()
function validate(a){
  if(!nonblank(a?.id)||!nonblank(a?.name)) throw Error('Assembly ID and name must be nonempty text.')
  if(!Array.isArray(a.dimensions)) throw Error('The assembly needs a dimensions array.')
  const ids=new Set()
  a.dimensions.forEach((d,i)=>{
    try{
      if(!nonblank(d?.id)||!nonblank(d?.name)) throw Error('ID and name must be nonempty text.')
      if(ids.has(d.id))throw Error('Duplicate ID “'+d.id+'”. Use a unique ID.')
      ids.add(d.id)
      if(![1,-1].includes(d.direction)) throw Error('Direction must be 1 or -1.')
      if(![MM,UM].includes(d.unit)) throw Error('Choose mm or µm.')
      for(const key of dataKeys){
        if(!Number.isFinite(d[key])) throw Error(titleCase(key)+' must be a number.')
        try{microns(d[key],d.unit)}catch(e){throw Error(titleCase(key)+' · '+e.message)}
      }
      inspect(d)
    }catch(e){throw Error('Dimension '+(i+1)+' · '+e.message)}
  })
  return a
}
function calculate(a){
  let min=0n,nom=0n,max=0n
  const items=a.dimensions.map((d,i)=>{
    const v=inspect(d)
    min+=v.min;nom+=v.nom;max+=v.max
    return {...v,i,d}
  })
  return {min,nom,max,span:max-min,items}
}
function changeUnit(d,unit) {
  const values={}
  for(const k of dataKeys) values[k]=numeric(fmt(microns(d[k],d.unit),unit),unit)
  return {...d,...values,unit}
}
function csv(a){
  const g=calculate(a)
  const escape=v=>/[",\n\r]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':v
  const lines=['assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm']
  for(const {d,span} of g.items)lines.push([a.id,a.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,fmt(span),fmt(g.nom),fmt(g.min),fmt(g.max)].map(escape).join(','))
  return lines.join('\r\n')+'\r\n'
}
const example={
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
