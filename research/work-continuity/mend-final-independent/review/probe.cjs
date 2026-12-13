const {run}=require('./common.cjs');
run('02-inspect',async({context,page,shot,baseline,dir,f,write,log,env,candidate})=>{
const ctx=await context(),p=await page(ctx);
const b=name=>p.getByRole('button',{name,exact:true});
await p.getByText('Files',{exact:true}).click();await shot(p,'files');console.log((await p.locator('body').ariaSnapshot()).split('- main:')[0]);await p.getByText('Files',{exact:true}).click();
for (const name of ['Edit Toasters & kettles','Edit notes for Toasters & kettles']){
await b(name).click();console.log((await p.locator('body').ariaSnapshot()).split('- dialog').at(-1).slice(-1400));await shot(p,name.startsWith('Edit notes')?'notes':'edit');
console.log(await p.locator('input,textarea').evaluateAll(x=>x.filter(y=>y.checkVisibility()).map(y=>[y.type,y.name,y.value,y.id])));await p.keyboard.press('Escape');
}
}).catch(e=>{console.error(e);process.exitCode=1});
