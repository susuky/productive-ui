const {withSite,inspect,write}=require('./browser.cjs')
withSite('original',async({visit})=>{
const p=await visit(390,844), dir='entry/original/';
const score=()=>p.getByRole('button',{name:/ADD 1 POINT/i}).first().tap()
await score();await score();await inspect(p,dir+'rallies');
await p.getByRole('button',{name:/Edit name for Maya/}).tap();await p.locator('input:visible').first().fill('Court 7 Chen');await p.getByText('Save name',{exact:true}).tap();await p.reload();
await p.getByRole('button',{name:/Undo point/i}).tap();let ui=await inspect(p,dir+'undo');console.log(ui.text);
const file=p.waitForEvent('download');await p.getByRole('button',{name:'Save match JSON'}).tap();const d=await file;await d.saveAs(dir+'save.json');console.log(d.suggestedFilename(),require('node:fs').readFileSync(dir+'save.json','utf8').slice(0,1800));
await p.getByRole('button',{name:'New match'}).tap();ui=await inspect(p,dir+'new');console.log(ui.text,await p.locator('input:visible,select:visible').evaluateAll(els=>els.map(e=>e.outerHTML)));
}).catch(e=>{console.error(e);process.exitCode=1})
