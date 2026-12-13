const {fs,products,sizes,run,open,snap,save,settle}=require('./harness.cjs')
const {select}=require('./ui.cjs'),{gesture}=require('./gesture.cjs')
run(async b=>{
 for(let a of products)for(let i of [0,1]){
  let dir='corners/'+a+'/',id=dir+sizes[i].join('x');fs.mkdirSync(dir,{recursive:true})
  let o={a,...await open(b,a,sizes[i])}
  try{await select(o,'Guest');await snap(o.p,id+'-before');let g=await gesture(o,199,147,-9,-6);save(id+'.json',g);await snap(o.p,id+'-after');console.log(id,g.from,g.result)}
  finally{await o.c.close()}
 }
})

