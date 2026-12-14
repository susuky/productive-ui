const {session,sleep,save,actions,cp,path,A,fs}=require('./helpers.cjs');
const cases=[['rec','record','pro','seventh-h32'],['image','mini','pro','seventh-h03'],['svg','svg','pro','fifth-f03'],['empty','mini','int',''],['raw','queue','n',''],['no-skill','svg','n','']];
async function tools(t){
 const {k,hit,keys,snap,press,log,p,out,mobile,i,view,show,drag,until}=t;
 const frame=async(name)=>{
  await sleep(230);await snap(name);
  const controls=await view(),focus=await show(name),state=await p.evaluate(()=>{
   let visible=Array.from(document.querySelectorAll('body *:not(script):not(option):not(svg):not(path)')).filter(e=>e.offsetHeight&&e.offsetWidth&&e.children.length===0&&e.innerText?.trim()).map(e=>{let r=e.getBoundingClientRect();return [e.tagName,e.innerText.trim().slice(0,180),Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}).filter(a=>a[3]+a[5]>0&&a[3]<innerHeight);
   let selectors=Array.from(document.querySelectorAll('select')).filter(e=>e.offsetHeight>0).map(e=>{let r=e.getBoundingClientRect();return [e.id,e.value,e.selectedOptions[0]?.textContent.trim(),r.top,r.bottom]});
   let links=Array.from(document.querySelectorAll('a')).filter(e=>e.offsetHeight>0).map(e=>{let r=e.getBoundingClientRect();return [e.innerText.trim(),e.getAttribute('aria-label'),e.getAttribute('href'),r.x,r.y,r.width,r.height]}).slice(0,23);
   return {top:scrollY,viewport:[innerWidth,innerHeight],visible,selectors,links}
  });let result={url:p.url(),focus,controls,...state};save(out+'/'+name+'.json',result);log('state',name,state.top,state.selectors);return result
 };
 const nav=async id=>{let n=0;if(mobile)await press('#'+id);else{let current=await show('navigate');n=await until(f=>f[1]===id,current[1]==='run-select'||current[1]==='prepare-arm'||current[1]==='prepare-task'||current[1]==='copy-prepare'?'Shift+Tab':'Tab',24);await keys('Enter')}log('nav cost',id,n,mobile?1:0);await sleep(250);return n};
 const choose=async(id,text)=>{
  if(mobile)await press('#'+id);else if((await show('prior'))[1]!==id)await until(f=>f[1]===id,'Tab',14);
  if(!mobile)await k('Alt+ArrowDown');await sleep(110);
  let seq=['Home',...text.split(''),'Enter'];await k(...seq);await sleep(320);log('choose',id,text,await show('chosen'),p.url());
 };
 const copy=async name=>{
  let n=0;if(mobile)await press('#copy-prepare');else{n=await until(f=>f[1]==='copy-prepare','Tab',12);await keys('Enter')}
  await sleep(190);const clip=await p.evaluate(()=>navigator.clipboard.readText()),shown=await p.locator('code:visible').allInnerTexts();log('copy',name,n,clip,shown[0]);save(out+'/'+name+'-copy.json',{clip,shown:shown.slice(0,4),url:p.url()});return clip
 };
 const prepare=async()=>{
  let n=0;if(mobile){const v=(await view()).find(a=>a[2]==='Prepare a comparison');if(!v)throw Error('Prepare outside viewport');await hit(v[3]+v[5]/2,v[4]+v[6]/2)}
  else{n=await until(f=>f[6]==='Prepare a comparison','Tab',14);await keys('Enter')}
  log('prepare cost',n,mobile?1:0);await sleep(300);return n
 };
 return {frame,nav,choose,copy,prepare}
}
async function test(tab,b,i,item,stamp){
 const [code,task,arm,run]=item,t=await actions(await tab(b,i,stamp+'-'+i+'-'+code,'arena')),{p,k,log,snap,out}=t,{frame,nav,choose,copy,prepare}=await tools(t);
 let summary={code,i};try{
 await frame('entry');summary.runCost=await nav('conditions-tab');await frame('task');
 await choose('prepare-task',task);await choose('prepare-arm',arm);let runState=await frame('prepared');summary.selection=runState.selectors;summary.copy=await copy('prepared');summary.resultCost=await nav('runs-tab');let state=await frame('default');summary.default=state.selectors[0];
 if(run&&!state.selectors[0]?.[2]?.startsWith(run)){await choose('run-select',run);state=await frame('specific')}
 summary.route=state.url;summary.selected=state.selectors[0];summary.backCost=code==='empty'?await prepare():await nav('conditions-tab');let back=await frame('back');summary.back=back.selectors;
 summary.returnCost=await nav('runs-tab');let returned=await frame('returned');summary.returned=returned.selectors;
 await p.reload({waitUntil:'domcontentloaded',timeout:18000});await sleep(360);summary.reload=(await frame('reload')).selectors;
 }catch(e){summary.error=e.message;log('stopped',e.stack);await snap('stopped')}
 save(out+'/summary.json',summary);console.log(i,code,summary.route,summary.error||summary.selected?.[2],summary.runCost,summary.resultCost,summary.backCost,summary.returnCost);await t.c.close()
}
if(require.main===module)session(async({fresh,tab})=>{let b=await fresh();for(let item of cases)await Promise.all([0,1,2].map(i=>test(tab,b,i,item,process.argv[2]||'journey')))});
module.exports={cases,tools,test};
