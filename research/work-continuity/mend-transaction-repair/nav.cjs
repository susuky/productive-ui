const {run}=require('./helpers.cjs')
run(async via=>{
 const c=await via.context(),a=await via.page(c)
 await a.evaluate(()=>{
  const arr=[typeof navigation,typeof NavigateEvent,typeof NavigateEvent.prototype.deferPageSwap];
  const record=e=>{arr.push([e.type,e.navigationType,e.canIntercept]);sessionStorage.setItem('navTest',JSON.stringify(arr))}
  navigation.addEventListener('navigate',record)
  for (const event of ['visibilitychange','beforeunload','pagehide'])window.addEventListener(event,record)
 })
 await a.reload()
 console.log(await a.evaluate(()=>sessionStorage.getItem('navTest')))
 await c.close()
})
