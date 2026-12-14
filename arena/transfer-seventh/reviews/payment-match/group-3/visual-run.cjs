const {launch,Case,products}=require('./browser.cjs')
launch(async test=>{
for(const alias of process.env.ONLY?.split(',')||products)for(const width of process.env.WIDTHS?.split(',').map(Number)||[1440,390,320]){
 const c=new Case(test,alias,width,process.env.FOLDER||'visual-run')
 try{
  await c.fresh('initial');await c.observe('1-ledger',600)
  await c.pair();await c.allocate('123.45');await c.observe('2-partial',3750)
  await c.filter('invoices');await c.observe('3-filter',400)
  const file=await c.download('3-workspace')
  await c.fresh('receiver');await c.receive(file);await c.observe('4-received',3750)
  await c.click(c.undo);await c.pair();await c.allocate('120.00');await c.observe('5-corrected',3750)
  console.log(alias,width,'done')
 }catch(e){c.log.blocked=String(e);console.error(alias,width,'after',Object.keys(c.log.observations).at(-1),e.message.slice(0,500));await c.observe('blocked').catch(()=>{})}
 finally{await c.end()}
}
})
