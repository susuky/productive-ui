module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
let owners=async()=>g.locator('select[aria-label^=Assign]').evaluateAll(els=>els.map(e=>[e.getAttribute('aria-label').split(' ')[1],e.selectedOptions[0].textContent]))
await id('search').fill('nonsensical-release');await snap(g,'empty');await id('search').fill('')
const blocked=g.locator('[data-filter=blocked]');w===1440?await key(g,blocked):await click(g,blocked)
let start=await owners();mark('original',start);assert.deepEqual(start,[['REL-107','Alex'],['REL-105','Nora'],['REL-103','Mina']])
async function assign(){
 for(let n of [107,105]){const l=g.getByLabel('Select REL-'+n,{exact:false});w===1440?await key(g,l,'Space'):await click(g,l)}
 await tap('assign-open');await id('batch-owner').selectOption({label:'Mina'});await tap('assign-submit')
}
await assign();mark('assigned',await owners());assert.deepEqual((await owners()).map(x=>x[1]),['Mina','Mina','Mina']);await snap(g,'assigned')
await tap('undo');mark('undo',await owners());assert.deepEqual(await owners(),start);assert.equal(await blocked.getAttribute('aria-pressed'),'true');await snap(g,'undo')
let csv=await download(g,id('export'),'releases.csv');mark('download',read(csv))
await g.reload();mark('reloaded',await owners());await snap(g,'reloaded')
if(await blocked.getAttribute('aria-pressed')!=='true')await click(g,blocked)
await assign();await g.reload();mark('saved',await owners());await snap(g,'saved')

}
