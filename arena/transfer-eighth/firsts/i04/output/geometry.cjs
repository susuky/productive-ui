require('./test.cjs')(async function measure({page,shot}){
 const base=require('../input/show.json')
 const suffix=process.argv[2]||'before'
 for(const [w,h] of [[320,480],[390,640],[1440,900]]){
   const p=await page(w,h),over=[],clip=[],hits=[]
   for(const c of base.cues){
     const size=await p.evaluate(()=>{
       const $=s=>document.querySelector(s),rect=s=>$(s).getBoundingClientRect(),call=rect('#call')
       const range=document.createRange()
       range.selectNodeContents($('.cue h2 .id'))
       return [Math.round(rect('.art').x-range.getBoundingClientRect().right),$('.followText')?Math.round(rect('.followText').bottom-call.bottom):0,Math.round(rect('#go').top),$('#call').scrollWidth-call.width]
     })
     if(size[0]<-17||size[3]>1)over.push([c.id,size[0],size[3]])
     if(size[1]>0)clip.push([c.id,size[1]])
     hits.push(size[2])
     if(['C-002','C-017','C-018','C-019'].includes(c.id)&&w===320)await shot(p,suffix+c.id)
     if(w===1440&&c.id==='C-017')await shot(p,suffix+'Desk17')
     if(w===390&&c.id==='C-018')await shot(p,suffix+'Phone18')
     await p.keyboard.press('g')
   }
   console.log(w,JSON.stringify({over,clip,goTop:[...new Set(hits)]}))
   await p.context().close()
 }
})
