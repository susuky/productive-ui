const {main,aliases,aria,shot,fs,write,file,settings,ready}=require('./common.cjs')
const {edit,report}=require('./actions.cjs')
main(async({open})=>{for(const a of aliases){for(const v of settings.viewports){
 const n=v.join('x'),p=await open(a,v)
 try {
  await shot(p,a,n+'-initial')
  await edit(p,a,n)
  await shot(p,a,n+'-edited')
  let r=await report(p)
  write(file(a,n+'-edited.json'),r)
  fs.writeFileSync(file(a,n+'-edited.txt'),await aria(p))
  console.log(a,n,r.Text.value,r.X.value,r.Y.value,JSON.stringify(r.paper))
 }catch(e){fs.appendFileSync('first-failures.log',new Date().toISOString()+' '+a+' '+n+' '+e.stack+'\n');console.log(a,n,e.message.slice(0,200));await shot(p,a,n+'-failure');fs.writeFileSync(file(a,n+'-failure.txt'),await aria(p));break}
 finally {await p.context().close()}
}}})
