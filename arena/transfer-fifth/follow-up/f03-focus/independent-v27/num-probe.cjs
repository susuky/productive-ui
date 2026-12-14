const {run}=require('./common.cjs')
run({nprobe:async t=>{let {open,shape,mark,field,loc,act}=t;await open();await shape("jetty")
for(let [f,v,k] of [['rect_width','17.5mm','ArrowUp'],['selected_y','-1.75cm','ArrowDown'],['rect_rx','5%','Enter'],['rect_rx','2.33mm',()=>act('#rect_rx #upButton')],['rect_rx','0.03in',()=>act('#rect_rx #downButton')],['rect_width','0.47','ArrowDown'],['rect_height','0.63',()=>act('#rect_height #downButton')]]){
await field(f,v,k);let a=await mark(v);let j=a.objects.jetty;console.log(f,v,[await loc('#'+f+' input').inputValue(),j.x,j.y,j.width,j.height,j.rx,j.ry,j.bounds,a.history]);}
await t.download("nprobe")
}})