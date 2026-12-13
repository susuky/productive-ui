const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {ops,aria,button,block}=require('./visual.cjs');
async function measure(p){
 return await p.evaluate(()=>{
 const width=document.documentElement.clientWidth,bodyWidth=document.documentElement.scrollWidth;
 let cues=[],clipped=[];
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let n;
 while(n=walk.nextNode()){
 let value=n.textContent.trim();if(!/(S00[127]|Noah Lin|Ava Chen|North|South|00:3[126]\.)/.test(value))continue;
 const e=n.parentElement;if(!e.closest('button,main')||!e.getClientRects().length)continue;
 const r=document.createRange();r.selectNodeContents(n);
 let rects=[...r.getClientRects()].filter(k=>k.width>0).map(k=>[k.left,k.right]);
 if(!rects.length)continue;
 const box={text:value,rects,font:getComputedStyle(e).fontSize};
 cues.push(box);
 if(rects.some(([l,r])=>l<-.5||r>width+.5))clipped.push(box);
 }
 return {width,bodyWidth,cues,clipped}
 })
}
async function run(b,url,dir='mobile'){
 fs.mkdirSync(dir,{recursive:true});
 for(let a of aliases){
 let states={};
 for(let size of sizes){
 let p=await open(b,url,a,size);try{
 let state=states[size.join('x')]=await measure(p);
 if(size[0]===320&&size[1]===480){
 let name=a==='Q20'?/^Noah Lin/:a==='Q23'?/^Edit heat.*S002/:/^Edit seed.*S002/;
 await button(p,name).first().scrollIntoViewIfNeeded();await snap(p,dir+'/'+a+'-longTeam');
 }
 if(state.clipped.length||state.bodyWidth>state.width)console.log(a,size,state.clipped,state.bodyWidth);
 }finally{await p.context().close()}
 }
 json(dir+'/'+a+'-cues.json',states)
 }
}
module.exports={run};
