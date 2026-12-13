const {batch}=require('./harness.cjs')
async function observe(c,label){
 await c.p.waitForTimeout(550)
 let row=await c.read(label,true)
 row.hit=await c.p.evaluate(()=>{
   const host=document.activeElement
   let input=host;while(input.shadowRoot?.activeElement)input=input.shadowRoot.activeElement
   const r=input.getBoundingClientRect()
   const visible=[]
   for(let x=Math.floor(r.left);x<Math.ceil(r.right);x++)if(document.elementFromPoint(x,r.top+r.height/2)===host)visible.push(x)
   return {id:host.id,value:input.value,box:[r.left,r.right],uncovered:[visible[0],visible[visible.length-1]],uncoveredWidth:visible.length}
 })
}

async function inspect(c){
 await c.begin();await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id');await observe(c,'initial')
 await c.key('Control+a');await c.insert('松灣5');await observe(c,'zh')
 await c.key('Tab');await c.key('Shift+Tab');await observe(c,'back')
 await c.key('Control+a');await c.p.keyboard.type('Jetty');await observe(c,'en')
 await c.key('Tab');await c.key('Shift+Tab');await observe(c,'back-en')
 await c.save('renamed')
}
const jobs=[]
for (const v of ['v5','v4'])for(const i of [1,2])jobs.push([v,i,'visible',inspect])
batch(jobs)
