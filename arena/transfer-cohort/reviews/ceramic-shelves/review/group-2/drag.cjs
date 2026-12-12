const {launch,names,ui,snap,write,start,cfg,fs,dir}=require('./base.cjs');
const {chip,data}=require('./visual.cjs');
async function drag(p,{x,y,width,height},dx=8,dy=105){
const c=await p.context().newCDPSession(p),points=[];
for(let i=0;i<=12;i++){const pt={x:x+width*(0.5+dx/120*i/12),y:y+height*(0.5+dy/120*i/12),id:1};points.push(pt);await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pt]});await p.waitForTimeout(i?17:110)}
await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();await p.waitForTimeout(300);return points}
async function screen(p,id){const part=chip(p,id).first();await part.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(200);return part}
async function test(){const b=await launch();try{for(const a of names){for(const [w,h] of cfg.viewports.slice(-2)){const p=await start(b,a,w,h),prefix='visual/'+a+'-'+w+'x'+h+'-touch',d={};
try{await (await screen(p,'P03')).tap();await p.waitForTimeout(320);d.selected=await data(p);const c=await screen(p,'P01');d.box=await c.boundingBox();d.points=await drag(p,d.box);d.result=await data(p);await snap(p,prefix+'.png');console.log(a,w,d.result.visible.find(b=>b[0].includes('P01'))?.[0])}catch(e){console.log(a,w,e.message);d.error=e.stack}finally{write(prefix+'.json',d);await p.context().close()}}}}finally{await b.close()}}
module.exports={drag,screen};
if(require.main===module)test().catch(e=>{console.error(e);process.exitCode=1})

