const {serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path}=require('./base.cjs');
class UI{
 constructor(p,a,s,folder){this.p=p;this.a=a;this.s=s;this.folder=folder;this.log=[];this.mob=s!==0;this.w=sizes[s][0];this.h=sizes[s][1];this.rec('opened',{size:sizes[s],alias:a});fs.mkdirSync(folder,{recursive:true})}
 rec(event,payload={}){this.log.push({event,time:now(),...payload});write(this.folder+'/journey.json',this.log)}
 role(role,name){return this.p.getByRole(role,name?{name,exact:typeof name==='string'}:{}).first()}
 btn(name){return this.role('button',name)}
 async snapshot(){return aria(this.p)}
 async position(){return this.p.evaluate(()=>({x:scrollX,y:scrollY,w:innerWidth,h:innerHeight,focus:document.activeElement?.tagName}))}
 async shot(tag,delay=80){const p=this.p;await stable(p);if(delay)await p.waitForTimeout(delay);const f=this.folder+'/'+tag;await p.screenshot({path:f+'.png',fullPage:false});fs.writeFileSync(f+'.txt',await this.snapshot());this.rec('screenshot',{tag,position:await this.position()})}
 async isActive(l){return l.evaluate(el=>el===document.activeElement||el.contains(document.activeElement))}
 async focus(l,label){
 let k=0;
 for(;k<75;k++){if(await this.isActive(l))break;await this.p.keyboard.press('Tab')};
 this.rec('tab',{label,presses:k,matched:k<75,position:await this.position()});
 if(k>=75){throw Error('Tab 未抵達 '+label)}
 }
 async swipe(amount,localX){
 let y=amount>0?this.h-66:88, dest=Math.max(84,Math.min(this.h-66,y-amount));let x=Math.round(localX||this.w*0.54);
 const t=this.touch??=await this.p.context().newCDPSession(this.p);
 const send=(type,y)=>t.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await send('touchStart',y);for(let i=1;i<=10;i++){await send('touchMove',Math.round(y+(dest-y)*i/10));await this.p.waitForTimeout(13)}await this.p.waitForTimeout(95);await send('touchEnd');await this.p.waitForTimeout(240);
 this.rec('swipe',{x,y,dest,position:await this.position()});
 }
 async point(l,label){
 const p=this.p;await l.waitFor({state:'visible'});for(let i=0;i<=12;i++){
 const r=await l.boundingBox();if(!r)throw Error(label+' 不在畫面');
 let x=Math.round(r.x+r.width/2),y=Math.round(r.y+r.height/2);
 const hit=await l.evaluate((el,{x,y})=>{const e=document.elementFromPoint(x,y);return e===el||el.contains(e)||!!(el.labels&&Array.from(el.labels).some(b=>b.contains(e)))},{x,y});
 if(hit&&x>0&&x<this.w&&y>0&&y<this.h){return {x,y,r}}
 if(i===12)throw Error('無法在可見介面點按 '+label+' '+JSON.stringify(r));
 const step=y<this.h/2?Math.min(-105,y-110):Math.max(105,y-this.h+100);
 await this.swipe(step)
 }}
 async activate(l,label,mode='Enter'){
 if(this.mob){const {x,y,r}=await this.point(l,label);await this.p.touchscreen.tap(x,y);this.rec('tap',{label,x,y,rect:r,position:await this.position()})}
 else{await this.focus(l,label);if(mode)await this.p.keyboard.press(mode);this.rec('key',{label,key:mode,position:await this.position()})}
 await this.p.waitForTimeout(75)
 }
 async click(name){return this.activate(this.btn(name),String(name))}
 async openImport(file=data){
 if(!await this.btn(/^匯入活動/).isVisible())await this.click(/檔案/);
 const chooser=this.p.waitForEvent('filechooser',{timeout:4000}).catch(()=>null);
 await this.click(/^匯入活動/);const fc=await chooser;if(!fc)throw Error('匯入後未觸發選檔');await fc.setFiles(file);this.rec('file input',{file:path.relative(__dirname,file)});await stable(this.p)
 }
 async error(e){this.rec('error',{message:e.message,stack:e.stack});console.log(this.a,this.s,e.message);await this.shot('failure').catch(()=>{})}
}
module.exports={UI,serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path};
