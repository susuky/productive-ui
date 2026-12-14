const {session}=require('./observe.cjs');
const {launch,sizes,fs,p}=require('./runner.cjs');
(async()=>{
 const b=await launch(),dest=p.resolve(__dirname,process.argv[2]||'oldstack-'+Date.now());fs.mkdirSync(dest);
 for(const [w,h] of sizes){
  const file=p.resolve(__dirname,process.argv[3]||'s1','Y29',String(w),'lower','01-behind.json'),a=await session(b,'original/product',w,h,p.join(dest,String(w)));
  try{await a.open();await a.load(file);await a.click(a.page.locator('#list button').filter({hasText:'2027-05-09'}));await a.page.locator('#paper [data-id="ticket-b"]').scrollIntoViewIfNeeded();await a.mark('01-first');await a.drag('ticket-a');await a.state('02-drag');await a.undo();await a.state('03-undo')}
  catch(e){console.error(e);await a.failure(e)}finally{await a.close()}
 }await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
