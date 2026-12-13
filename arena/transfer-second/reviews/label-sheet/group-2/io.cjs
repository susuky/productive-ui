const {main,aliases,aria,shot,fs,write,file,settings,ready}=require('./common.cjs')
const {role,act,btn,field,edit,set,report,choose,mobile,navigate}=require('./actions.cjs')
async function menu(p){
 if(await btn(p,/^Export JSON/).isVisible())return
 if(mobile(p))await p.getByText('Open studio',{exact:true}).first().tap()
 else {
   let link=p.locator('summary')
   await navigate(p,link,true)
   await p.keyboard.press('Enter')
 }
 await p.waitForTimeout(100)
}
async function dismiss(p){
 if(await btn(p,/^Export JSON/).isVisible()){
  await p.keyboard.press('Escape')
  if(await btn(p,/^Export JSON/).isVisible())await p.getByText('Open studio',{exact:true}).first().tap()
 }
}
async function download(p,a,n){
 let json=n.endsWith('.json')
 let button=btn(p,json?/^Export JSON/:'SVG')
 if(json||!await button.isVisible()){
  await menu(p)
  if(!json)button=btn(p,/Download SVG/)
 }
 let [d]=await Promise.all([p.waitForEvent('download',{timeout:5500}),act(p,button)])
 await d.saveAs(file(a,n))
 fs.appendFileSync(file(a,'downloads.ndjson'),JSON.stringify({at:new Date().toISOString(),name:d.suggestedFilename(),saved:n})+'\n')
 await dismiss(p)
}
async function importFile(p,a,n){
 await menu(p)
 let [ch]=await Promise.all([p.waitForEvent('filechooser',{timeout:5500}),act(p,btn(p,/Import JSON/))])
 await ch.setFiles(file(a,n))
 await ready(p)
}
async function record(p,a,n){
 await shot(p,a,n)
 let s=await aria(p);fs.writeFileSync(file(a,n+'.txt'),s)
 return s
}
function dialogs(p,a){p.on('dialog',async d=>{fs.appendFileSync(file(a,'dialogs.ndjson'),JSON.stringify({at:new Date().toISOString(),type:d.type(),message:d.message()})+'\n');await d.accept()})}
async function fail(p,a,n,e){
 let msg=new Date().toISOString()+' '+a+' '+n+' '+e.stack
 fs.appendFileSync('first-failures.log',msg+'\n')
 console.log(a,n,e.message.slice(0,180))
 if(!p.isClosed())await record(p,a,n+'-failure')
}
module.exports={menu,dismiss,download,importFile,record,dialogs,fail}
