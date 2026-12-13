const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const {calculate,fmt,inspect,validate,changeUnit}=vm.runInNewContext(fs.readFileSync('site/core.js','utf8')+'\n;({calculate,fmt,inspect,validate,changeUnit})')
const ints=(n,min)=>Math.floor(Math.random()*n)+min
const cases=[]
let counted=0
for(let j=0;j<256;j++){
  const rows=Array.from({length:1+j%8},(_,i)=>{
    const nominal=ints(9000,0)
    const lower=Math.max(-nominal,ints(120,-60))
    return {id:'d'+i,name:'washer',nominal,lower,upper:lower+ints(100,0),unit:'µm',direction:ints(2,0)?1:-1}
  })
  const d=rows.map((r,i)=>((j+i)%2)?{...r,unit:'mm',lower:r.lower/1000,upper:r.upper/1000,nominal:r.nominal/1000}:r)
  const a=validate({id:'shop',name:'seat',dimensions:d}),g=calculate(a)
  const combinations=Array.from({length:2**rows.length},(_,bits)=>rows.reduce((sum,r,i)=>sum+r.direction*(r.nominal+(bits&(1<<i)?r.upper:r.lower)),0))
  counted+=combinations.length
  assert.equal(Number(g.min),Math.min(...combinations));assert.equal(Number(g.max),Math.max(...combinations))
  assert.equal(Number(g.nom),rows.reduce((n,r)=>n+r.direction*r.nominal,0))
  rows.forEach((r,i)=>{
    assert.equal(Number(g.items[i].span),r.upper-r.lower)
    const rr=changeUnit(d[i],'µm')
    for(const k of ['unit','nominal','lower','upper'])assert.equal(rr[k],r[k])
  })
  cases.push(a)
}
fs.writeFileSync('output/mixed-cases.json',JSON.stringify(cases))
console.log('256 mixed-unit stacks, '+counted+' explicit endpoint combinations, nominal gaps, individual spans and unit conversion OK')
for(const [x,u,expected] of [[0n,'mm','0'],[80n,'mm','0.08'],[-5n,'mm','-0.005'],[900000n,'mm','900'],[-40000n,'µm','-40000']])assert.equal(fmt(x,u),expected)
console.log('Exact signed formatting OK')
