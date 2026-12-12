const {launch,names,ui,snap,write,start,cfg,fs,dir,root,path,place,fixture,specs,group}=require('./base.cjs'),{isDeepStrictEqual:eq}=require('node:util');
const {screen,drag}=require('./drag.cjs'),{data}=require('./visual.cjs');
(async()=>{let b=await launch();try{for (const a of names){const prefix='runs/'+a+'/touch-overlap',p=await start(b,a,320,480),r={};
try{
 const t=await screen(p,'P01');r.from=await t.boundingBox();r.reference={attempted:[160,145,280,265],occupied:[190,135,400,345],intersection:[90,120]};r.path=await drag(p,r.from,140,125);await snap(p,prefix+'.png');r.result=await data(p);r.messages=await p.evaluate(()=>{let out=[];for(const el of document.querySelectorAll('body *')){if(['SCRIPT','STYLE'].includes(el.tagName)||!el.innerText?.match(/overlap/i)||[...el.children].some(c=>c.innerText?.match(/overlap/i)))continue;
 const b=el.getBoundingClientRect();if(!b.width||!b.height||getComputedStyle(el).visibility==='hidden')continue;out.push({text:el.innerText,top:b.y,bottom:b.bottom,left:b.x,right:b.right,inside:b.y>=-1&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1})}return out});
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#download').tap()]);await d.saveAs(place(prefix+'.json'));
 const result=JSON.parse(fs.readFileSync(place(prefix+'.json'),'utf8'));
 r.unchanged=Object.keys(fixture).every(k=>eq(result[k],fixture[k]))&&await p.locator('#undo').isDisabled();
 r.ok=r.unchanged&&r.messages.some(m=>m.inside);
 console.log(a,r.ok,r.unchanged,r.messages.map(x=>x.text+' '+Math.round(x.top)+'-'+Math.round(x.bottom)).join(' / '))
}catch(e){r.error=e.stack;console.error(a,e.message)}finally{write(prefix+'-record.json',r);await p.context().close()}}}finally{await b.close()}})()
