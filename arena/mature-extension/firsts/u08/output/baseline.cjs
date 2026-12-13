require('./session.cjs')(async({page,shot})=>{
  for (const [width,height,touch] of [[1280,800,false],[320,480,true]]){
    const p=await page(width,height,touch)
    await shot(p,'before-'+width)
  }
},'input/app')
