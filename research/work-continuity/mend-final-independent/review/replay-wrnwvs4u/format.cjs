const {run}=require('./common.cjs');
run('03-format',async({context,page,shot,baseline,dir,f,write,log,env,candidate})=>{
const fs=require('node:fs');
for(const [name,url] of [['candidate',candidate],['baseline',baseline]]){
 const p=await page(await context(),url), b=name=>p.getByRole('button',{name,exact:true}),files=p.getByText('Files',{exact:true});
 for(const [ext,type] of [['json','Save workspace (.json)'],['csv','Spreadsheet (.csv)']]){
 if(!await b(type).isVisible())await files.click();
 const [dl]=await Promise.all([p.waitForEvent('download'),b(type).click()]);await dl.saveAs(f(name+'.'+ext));console.log(name,dl.suggestedFilename());if(name==='candidate')console.log(fs.readFileSync(f(name+'.'+ext),'utf8'));
 }
 if(await b('Spreadsheet (.csv)').isVisible())await files.click();
 await b('Edit Toasters & kettles').click();await p.getByText('Session details & notes',{exact:true}).click();await b('Edit session name').click();
 console.log(await p.getByRole('dialog').ariaSnapshot());console.log(await p.locator('input,textarea').evaluateAll(x=>x.filter(y=>y.checkVisibility()).map(y=>[y.type,y.name,y.value,y.id])));
 await p.getByLabel('Starts',{exact:true}).fill('09:42');await p.keyboard.press('Escape');await shot(p,name+'-draft');console.log((await p.locator('body').ariaSnapshot()).split('article:')[1]);
 if(!await b('Save workspace (.json)').isVisible())await files.click();
 const [dl]=await Promise.all([p.waitForEvent('download'),b('Save workspace (.json)').click()]);await dl.saveAs(f(name+'-draft.json'));console.log(fs.readFileSync(f(name+'-draft.json'),'utf8').slice(-800));
}
}).catch(e=>{console.error(e);process.exitCode=1});
