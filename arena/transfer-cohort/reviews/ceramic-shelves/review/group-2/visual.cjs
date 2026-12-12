const {launch,names,ui,snap,write,start,cfg,fs,dir}=require('./base.cjs');
const fields=p=>p.locator('select#destination, select#shelf, select#dest'),action=p=>p.getByRole('button',{name:/^(Move( piece)?|Apply position)$/i});
const chip=(p,id='P01')=>p.locator('button[aria-label*="'+id+'"],g[aria-label*="'+id+'"]').filter({visible:true}).filter({hasNot:p.locator('select')});
async function goTab(p,locator,trace=[]){for(let i=0;i<32;i++){
if(await locator.evaluate(el=>el===document.activeElement))return;
await p.keyboard.press('Tab');trace.push(await p.evaluate(()=>{const el=document.activeElement;return el.id||el.getAttribute('aria-label')||el.innerText?.slice(0,35)||el.tagName}))}throw Error('Tab navigation failed')}
async function setPosition(p,{x=20,y=190,s='S2',touch=false,trace=[]}={}){
const shelf=fields(p), apply=action(p);
if(touch){await shelf.tap();await shelf.selectOption(s);trace.push('tap shelf '+s)}else{await goTab(p,shelf,trace);await p.keyboard.press(s==='S2'?'End':'Home')}
for(const [id,num] of [['x',x],['y',y]]){
const f=p.locator('#'+id);
if(touch){await f.tap();trace.push('tap '+id)}else{await goTab(p,f,trace)}
if((await f.inputValue())!==String(num)){await p.keyboard.press('Control+a');await p.keyboard.type(String(num),{delay:12})}}
if(touch){await apply.tap();trace.push('tap '+(await apply.innerText()))}else{await goTab(p,apply,trace);await p.keyboard.press('Enter')}
await p.waitForTimeout(300)}
async function data(p){return p.evaluate(()=>({scroll:scrollY,width:document.documentElement.scrollWidth,innerWidth,visible:[...document.querySelectorAll('button[aria-label],g[aria-label],input,select,button')].filter(x=>x.getBoundingClientRect().height>0 && getComputedStyle(x).visibility==='visible').map(x=>[x.id||x.name||x.getAttribute('aria-label')||x.innerText,x.value||'',...['x','y','width','height'].map(k=>Math.round(x.getBoundingClientRect()[k]))]),text:document.body.innerText}))}
async function test(){const b=await launch();try{for(const a of names){for(const [w,h] of cfg.viewports){let p=await start(b,a,w,h),trace=[],f='visual/'+a+'-'+w+'x'+h+'-',log={a,w,h,trace};
try{await snap(p,f+'start.png');log.start=await data(p);
if(w<500){let control=chip(p).first();await control.tap();trace.push('tap '+(await control.getAttribute('aria-label')));await p.waitForTimeout(150);
let jump=p.getByRole('button',{name:/^P01 . Set position|^Position P01$/i}).or(p.getByRole('link',{name:'Edit position'})).first();if(await jump.isVisible()&&(await jump.boundingBox()).y<(await fields(p).boundingBox()).y){await jump.tap();trace.push('jump to editor');await p.waitForTimeout(440)}}
await setPosition(p,{touch:w<500,trace});log.result=await data(p);await snap(p,f+'result.png');await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await p.waitForTimeout(100);await snap(p,f+'changed.png');log.changed=await data(p);
const onShelf=log.changed.visible.find(c=>c[0].includes('P01')&&c[0].includes('190'));if(!onShelf)console.log('VERIFY',a,w,h,log.changed.visible.slice(0,9));else{if(w<500){await chip(p).first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await snap(p,f+'shelf.png')}console.log(a,w,h,onShelf[0],log.result.scroll)}}catch(e){log.error=e.stack;console.log('ERROR',a,w,h,e.message.slice(0,290));await snap(p,f+'error.png')}finally{write(f+'record.json',log);await p.context().close()}}}}finally{await b.close()}}
module.exports={fields,action,chip,setPosition,goTab,data};
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1})

