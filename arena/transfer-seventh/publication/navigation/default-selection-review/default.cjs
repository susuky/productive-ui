const {server,launch,S,A,wait,open,snap,storage,state}=require('../transfer-fifth/corrections/f03-focus/independent-v32/base.cjs');
(async()=>{const b=await launch(),fresh=await launch();const {srv,url}=await server('arena');
await Promise.all([0,1,2].map(async i=>{let a=[],p=await open(b,i,url,A,a),take=async (name,page=p)=>{let st=await snap(page,A,'default-'+i+'-'+name);a.push({name,size:st.size,url:st.url,scroll:st.scroll,txt:st.txt.slice(0,380),focus:st.focus,select:st.ctrl.filter(c=>c[0]==='SELECT').map(c=>[c[1],c[3],c[4]])});return st},go=async id=>{
 if(i){let r=await p.locator('#'+id).boundingBox();if(!(r.y>0&&r.y+r.height<=await p.evaluate(()=>innerHeight)))throw Error('offscreen');await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);a.push({tap:id,r})}
 else{for(let k=0;k<20;k++){let f=await p.evaluate(()=>document.activeElement.id);if(f===id){await p.keyboard.press('Enter');a.push('Enter');break}
 let key=id==='runs-tab'?'Shift+Tab':'Tab';await p.keyboard.press(key);let after=await p.evaluate(()=>document.activeElement.id||document.activeElement.innerText.slice(0,20));a.push([key,after]);}}
 await wait(250)
 };
 try{await take('home');await go('conditions-tab');await take('run');await go('runs-tab');let r=await take('results');await p.reload();await wait(500);await take('reload');let other=await open(fresh,i,r.url,A,a);await take('new-browser',other);await other.context().close()}catch(e){a.push({error:e.message})}finally{storage(A,'run-default-'+i,a);console.log(i,a.map(f=>f.name?[f.name,f.url,f.select]:f));await p.context().close()}}))
srv.close();await b.close();await fresh.close()})().catch(e=>{console.error(e);process.exit(1)})
