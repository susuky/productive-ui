const {readFileSync}=require('node:fs'),assert=require('node:assert/strict')
const {results,validate,assessment}=Function(readFileSync('site/model.js','utf8')+';return {results,validate,assessment}')()
for(let trial=1;trial<=500;trial++){
 const arr=Array.from({length:1+(trial%8)},(_,i)=>{
  const n=(trial*(i+1)*293)%1200+100
  const lo=((i+1)*trial*89)%100-50
  const hi=lo+(i*55+trial)%100
  const mm=(trial+i)%3!==0
  const scale=mm?1000:1
  return {id:'d'+i,name:'Part',nominal:n/scale,lower:lo/scale,upper:hi/scale,direction:(trial+i)%2?1:-1,unit:mm?'mm':'µm'}
 })
 const a=validate({id:'case',name:'test',dimensions:arr}),r=results(a)
 let ends=[0],nom=0
 for(const d of arr){
  const scale=d.unit==='mm'?1000:1
  nom+=Math.round(d.direction*d.nominal*scale)
  ends=ends.flatMap(n=>[d.lower,d.upper].map(dev=>n+Math.round(d.direction*(d.nominal+dev)*scale)))
 }
 assert.deepEqual([r.min,r.nom,r.max],[Math.min(...ends),nom,Math.max(...ends)])
 assert.equal(r.span,r.parts.reduce((sum,x)=>sum+x.span,0))
}
for (const [min,max,expected] of [[1,2,'Always clear'],[-1,2,'Possible interference'],[-2,-1,'Always in interference'],[0,0,'Just touching'],[0,1,'Clearance or contact'],[-1,0,'Interference or contact']]) assert.equal(assessment({min,max})[1],expected)
console.log('500 stacks checked against explicit limit permutations; 6 boundary classifications passed')
