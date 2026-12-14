const {main,setup,boot,snap,saved}=require('./browse.cjs')
main(async b=>{let {page,click,observe}=await setup(b)
await boot(page);await page.waitForLoadState('networkidle')
for(let tab of ['conditions','runs','blind']){
await click('#'+tab+'-tab')
let controls=await observe();saved(tab,controls);await snap(page,tab)
console.log(tab,controls.slice(12).map(e=>[e[0],e[1],Array.isArray(e[2])?e[2].length:e[2].slice(0,38),e[3]?.slice(0,60)]).slice(0,35))
if(tab==='conditions')console.log(JSON.stringify(controls.filter(x=>x[0]?.startsWith('SELECT'))).slice(0,4700))
}
})
