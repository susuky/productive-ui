const {make,shot,names,ports,write}=require('./base.cjs');
const {shortEdit,btn,act,set,enterLog,field}=require('./operate.cjs');
const{download}=require('./flow.cjs');
const prefix=process.argv[2]||'focus';
async function geometry(p){
 return p.evaluate(()=>{
 const out={viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY],focus:document.activeElement?.name};
 for(const [key,selector] of Object.entries({blue:'#paper [data-id="studio-20"] rect',pink:'#paper [data-id="studio-21"] rect',pinkDate:'#paper [data-id="studio-21"] text:last-child',text:'input[name="text"]',x:'input[name="x"]',y:'input[name="y"]',save:'#save',undo:'#undo',warning:'#warning'})){
 const node=document.querySelector(selector);if(!node)continue;
 const {left,top,bottom,right,width,height}=node.getBoundingClientRect();
 const vh=Math.max(0,Math.min(innerHeight,bottom)-Math.max(0,top));
 out[key]={left,top,right,bottom,width,height,visibleHeight:vh,content:node.value||node.innerText||node.textContent}
 }return out
 })
}
async function drag(s,edge){
 const p=s.p,c=await s.ctx.newCDPSession(p);try{
 const {x,y,width,height}=await p.locator('#paper [data-id="guest"] rect').first().boundingBox();
 const size=await p.locator('#paper').boundingBox(),px=size.width/210;const xx=edge?x+width-1.5:x+width/2,yy=y+height/2;
 const dx=edge?-5:-4,dy=edge?0:2;
 enterLog(s,'touch',{edge,x:xx,y:yy,dx,dy,scale:px});
 const send=(type,i)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:xx+dx*i*px/6,y:yy+dy*i*px/6,radiusX:1,radiusY:1,id:1}]});
 await send('touchStart',0);for(let i=1;i<=6;i++)await send('touchMove',i);await send('touchEnd');await p.waitForTimeout(175)
 }finally{await c.detach()}
}
make(async open=>{for(const a of names)for(const v of ports){
 const s=await open(a,v);const dir=prefix+'/'+s.id;s.log=dir+'/route.json';
 try{
 await shortEdit(s,dir);await shot(s.p,dir+'/commit');const data=await geometry(s.p);write(dir+'/commit.json',data);console.log(s.id,'pink pixels visible',data.pink.visibleHeight.toFixed(1),'of',data.pink.height.toFixed(1),'Y',data.pink.top.toFixed(1));
 if(s.h===480){
 await set(s,'X',100);await shot(s.p,dir+'/overlap');write(dir+'/overlap.json',await geometry(s.p));
 await set(s,'X',117);await shot(s.p,dir+'/outside');write(dir+'/outside.json',await geometry(s.p));await set(s,'X',111);await shot(s.p,dir+'/correction')
 }
 if(s.h===844){
 const r=s.p.locator('#paper [data-id="guest"] rect').first();await r.tap();await shot(s.p,dir+'/guest-touch');
 await drag(s,false);await shot(s.p,dir+'/touch-move');await download(s,dir+'/touch-move.json');
 await drag(s,true);await shot(s.p,dir+'/touch-right-edge');await download(s,dir+'/touch-right-edge.json');
 await act(s,btn(s.p,'Undo'));await shot(s.p,dir+'/touch-undo');await download(s,dir+'/touch-undo.json')
 }
 }catch(e){write(dir+'/error.log',e.stack);console.log(s.id,e.message.slice(0,200))}finally{await s.ctx.close()}
}})
