const {batch} = require('./harness.cjs')
const slide = require('./slide.cjs')
async function test(c){
 await c.begin()
 await c.history('undo');await c.history('redo')
 await c.shape('lagoon');await c.via('elem_id')
 await c.key('Control+a');await c.insert('松灣5');await c.p.waitForTimeout(550)
 await c.read('after-replacement',true)
 await c.key('Tab');await c.key('Shift+Tab','returned',true)
 await c.key('Control+a');for (const k of 'Jetty') await c.key(k)
 await c.key('Tab');await c.key('Control+a');await c.insert('海濱 雲朵')
 await c.key('Shift+Tab');await c.key('End');await c.key('s')
 if(c.width<600){
  for(let i=1; i<=(c.width===320?2:1);i++){
   const trace=await slide(c);const st=await c.read('swipe'+i,true);st.trace=trace
  }
 }
 await c.key('End');await c.key('r','after-suffix',true);await c.key('Tab')
 await c.save('swipe')
 for(const e of c.row.events)if(e.toolbar.hit)console.log(c.row.version,c.width,e.step,e.focus,e.toolbar.scroll,e.toolbar.stickyRight,e.toolbar.hit.box,e.toolbar.hit.uncovered+'/'+e.toolbar.hit.total,e.trace?.start)
}
const jobs=[]
for(const v of process.argv.slice(2))for(const i of [0,1,2])jobs.push([v,i,'probe',test])
batch(jobs)
