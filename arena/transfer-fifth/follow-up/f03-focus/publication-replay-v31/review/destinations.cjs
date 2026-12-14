const {session,sleep,save,actions,cp,path,A,fs}=require('./helpers.cjs');
const {tools}=require('./journey.cjs');
const checks=[['seventh-h32','h32'],['seventh-h03','h03'],['fifth-f03','f03']];
async function review(b,tab,aport,i,run,tag,stamp){
 const t=await actions(await tab(b,i,stamp+'-'+i+'-'+tag,'arena','http://localhost:'+aport+'/arena/?view=results&run='+run)),{k,hit,keys,snap,press,log,p,out,mobile,view,show,drag,until,height,width}=t;
 let {frame,nav,copy}=await tools(t);let result={i,run,links:[]};
 const direct=p.url();
 try{
 let first=await frame('landing');result.entry=first.selectors;result.top=first.top;
 const firstLinks=first.links;let preview=firstLinks.find(a=>a[1]?.startsWith('Open preview:')),img=firstLinks.find(a=>a[2].includes('-initial.webp')&&a[2].includes(i?'390':'1440')),raw=firstLinks.find(a=>a[0]==='Raw observations'),corrected=firstLinks.find(a=>a[0]==='Open corrected preview');
 for(let [role,link] of [['preview',preview],['screen',img],['observations',raw],...(corrected?[['corrected',corrected]]:[])]){
  if(role!=='preview'){await p.goto(direct,{waitUntil:'domcontentloaded',timeout:18000});await sleep(440);await snap(role+'-entry')}
  let a=p.locator('a[href="'+link[2]+'"]:visible').first(),n=0,box;
  if(!mobile){
   while(n<11){if(await p.evaluate(()=>document.activeElement.getAttribute('href'))===link[2])break;await keys('Tab');n++}
   if(n===11)throw Error('Tab route '+role)
  }else{
   while(n<17){box=await a.boundingBox();if(!box)throw Error('No visible '+role);if(box.y<height-42&&box.y+box.height>76)break;
    let dy=Math.min(height-142,Math.max(130,Math.abs(box.y-height/2))),start=height-52;
    if(box.y<0)await drag(width-14,86,width-14,86+dy,11);else await drag(width-14,start,width-14,start-dy,11);n++;
   }
   if(n===17)throw Error('Swipe route '+role)
  }
  await snap(role+'-target');let before=await p.evaluate(()=>scrollY),href=new URL(link[2],direct).href,got=p.waitForResponse(r=>r.url()===href,{timeout:5000}).catch(()=>null);
  if(mobile){let top=Math.max(55,box.y),bottom=Math.min(height-5,box.y+box.height);await hit(box.x+box.width/2,(top+bottom)/2)}else await k('Enter');
  const resp=await got;await p.waitForLoadState('domcontentloaded',{timeout:13000});await sleep(role==='preview'||role==='corrected'?1200:460);await snap(role+'-opened');
  let observation={role,href:link[2],count:n,input:mobile?'touch-swipes':'tabs',before,status:resp?.status(),url:p.url(),title:await p.title(),actual:await p.evaluate(()=>[document.body?.innerText.slice(0,100),document.images[0]?.naturalWidth,document.images[0]?.naturalHeight])};log('destination',observation);result.links.push(observation);
  if(!resp||resp.status()>=400||p.url()!==href)throw Error('did not reach '+role+' from '+direct)
 }
 await p.goto(direct,{waitUntil:'domcontentloaded',timeout:18000});await sleep(500);await frame('again');result.backcost=await nav('conditions-tab');let back=await frame('back');result.back=back.selectors;result.copy=await copy('direct');await nav('runs-tab');result.returned=(await frame('returned')).selectors;
 }catch(e){result.error=e.message;log('stopped',e.stack);await snap('stopped')}
 save(out+'/summary.json',result);console.log(i,tag,result.links.map(v=>v.role+' '+v.status+' @'+v.count),result.error||'ok');await t.c.close()
}
session(async({fresh,tab,aport})=>{for(let [run,tag] of checks){let b=await fresh();await Promise.all([0,1,2].map(i=>review(b,tab,aport,i,run,tag,process.argv[2]||'destinations')));await b.close()}})

