require('./runner.cjs')(async({context,dims})=>{
 for(const dim of dims){
  const {p,c}=await context(dim), width=dim[0]
  const sn=async(name)=>p.screenshot({path:'output/'+name+'.png'})
  const bounds=()=>p.evaluate(()=>({viewport:[innerWidth,innerHeight,devicePixelRatio,navigator.language],touch:navigator.maxTouchPoints,body:[document.body.scrollWidth,document.body.scrollHeight],overflow:[...document.querySelectorAll('body *')].filter(x=>x.clientWidth>0&&x.scrollWidth>x.clientWidth+1).map(x=>x.id||x.className).slice(0,8),scroll:[document.querySelector('#prompt').scrollHeight,document.querySelector('#prompt').clientHeight]}))
  console.log('start',await bounds())
  if(width!==320)await sn('desk'+width)
  if(width<800)await p.tap('#sheetButton')
  if(width===320)await sn('list'+width)
  await p.fill('#search','12')
  if(width<800)await p.tap('[data-next="C-018"]')
  else await p.click('[data-next="C-018"]')
  console.log('12.5',await bounds())
  if(width===320)await sn('desk'+width)
  if(width===320){await p.tap('#activeEdit');await sn('edit'+width)}
  await c.close()
 }
})
