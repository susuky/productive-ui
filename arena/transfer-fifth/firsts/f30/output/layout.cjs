require('./host.cjs')(async open=>{
  for(const [w,h] of [[320,480],[390,640],[1330,768]]){
    const {p,act,shape,shot,stats,load}=await require('./flow.cjs')(open,w,h,'-layout')
    await load()
    const info=async()=>p.evaluate(()=>{
      const palette=document.querySelector('se-palette').shadowRoot
      return [window.innerWidth,window.visualViewport.width, ...['#workarea','#svgcontent','#svgcanvas','#canvasBackground','#palette','#palette_popup','#editor','.details','#name','#entries','.hex','#colors','#tools_top','#paint_tools'].map(sel=>{
        const el=palette.querySelector(sel)||document.querySelector(sel)
        if(!el)return
        const b=el.getBoundingClientRect()
        return [sel,...[b.x,b.y,b.width,b.height,el.scrollLeft,el.scrollTop,el.scrollWidth,el.scrollHeight].map(Math.round),getComputedStyle(el).minWidth]
      })]
    })
    await shape('mainsail')
    await shot('selected')
    await act('se-palette #open')
    await shot('palettes')
    await act('se-palette #new')
    await shot('new')
    console.log(await info())
    await p.close()
  }
})
