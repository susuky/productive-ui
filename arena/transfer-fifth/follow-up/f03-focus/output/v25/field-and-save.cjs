const {run,util,screens,art}=require('./baseline/util.cjs')
const assert=require('node:assert/strict')
run(async e=>{
 const {p,open,shape,field,sel,hist,w,ss,record,say,errors,history,download,loc,act,k,key}=util(e)
 const result=async label=>{
   const q=await p.locator('#svgcontent rect').first().evaluate(e=>[e.id,e.getAttribute('class')])
   record(label,{q,hist:await hist(),sel:await sel()});return q
 }
 await open(art,'fir');await shape('fir');await field('elem_id','lake','Tab')
 assert.deepEqual(await result('duplicate'),['fir',null])
 await field('elem_id','fir247','Enter');assert.deepEqual(await result('rename'),['fir247',null])
 await history('undo');assert.deepEqual(await result('undo'),['fir',null])
 await history('redo');assert.deepEqual(await result('redo'),['fir247',null])
 await shape('fir247');await field('elem_class','copper9','Tab')
 assert.deepEqual(await result('class'),['fir247','copper9'])
 await act('#elem_class input');await key('Meta+a');await k.type('blue8');await key('Enter')
 assert.deepEqual(await result('class-replaced'),['fir247','blue8'])
 await ss('id');await download('id')
 assert.deepEqual(errors,[]);say('PASS',w)
},{name:'attributes',sizes:screens})
