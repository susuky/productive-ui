const {make,shot,write,names,ports,fs,path,mkdir}=require('./base.cjs');
const {btn,act,enterLog,choose,set,shortEdit,field}=require('./operate.cjs');
const {download,transfer,reopen}=require('./flow.cjs');
const {isDeepStrictEqual:eq}=require('util');
const {pathToFileURL}=require('url');
const base=process.argv[2]||'tests';
const sample=JSON.parse(fs.readFileSync('../../original/sample.json'));
const fresh={version:1,name:'New layout',pages:[{id:'new-page',name:'New sheet',stickers:[{...sample.pages[1].stickers[0],id:'one',text:'New'}]}]};
write(base+'/new.json',fresh);
const actBtn=async(s,name)=>act(s,btn(s.p,name));
const mark=async(s,d,k,dl=true)=>{await shot(s.p,d+'/'+k); if(dl)await download(s,d+'/'+k+'.json')};
const drag=async(s,at,dx,dy)=>{
 const p=s.p,r=await p.locator('#paper [data-id="guest"] rect').first().boundingBox(),paper=await p.locator('#paper').boundingBox();
 const x=at==='edge'?r.x+r.width-1.5:r.x+r.width/2,y=r.y+r.height/2;
 const x2=x+dx*paper.width/210,y2=y+dy*paper.height/297;
 enterLog(s,'guest pointer drag',{at,r,x,y,x2,y2,dx,dy});
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x2,y2,{steps:12});await p.mouse.up();await p.waitForTimeout(150)
};
const pressPrint=async(s,file)=>{
 const p=s.p;
 const [beforeprint]=await Promise.all([p.evaluate(()=>new Promise(r=>{window.addEventListener('beforeprint',()=>r(true),{once:true});setTimeout(()=>r(false),4200)})),actBtn(s,'Print')]);
 enterLog(s,'print button',{file,beforeprint});
 await p.pdf({path:file+'.pdf',format:'A4',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false,scale:1,margin:{top:0,bottom:0,left:0,right:0}});
 const svg=await p.locator('#output svg').first().evaluate(e=>e.outerHTML);write(file+'-printed.svg',svg);
};
async function svgLook(browser,file){
 const context=await browser.newContext({viewport:{width:850,height:1170},deviceScaleFactor:1});try{
 const p=await context.newPage();await p.goto(pathToFileURL(path.resolve(file+'.svg')).href);await p.evaluate(()=>document.fonts.ready);
 await p.screenshot({path:file+'-standalone.png',fullPage:true});
 const res=await p.locator('svg').first().evaluate(node=>({contentType:document.contentType,width:node.getAttribute('width'),height:node.getAttribute('height'),viewBox:node.getAttribute('viewBox'),items:[...node.children].map(g=>({matrix:g.getAttribute('transform'),text:[...g.querySelectorAll('text')].map(t=>t.textContent),width:g.querySelector('rect')?.getAttribute('width')}))}));write(file+'-standalone.json',res);
 }finally{await context.close()}
}
async function proof(s,b,d,k){await download(s,d+'/'+k+'.svg',true);await svgLook(b,d+'/'+k);await pressPrint(s,d+'/'+k)}
async function phone(open,a,d){
 const t=await open(a,ports[1]); t.log=d+'/phone-route.json';
 try{
 await transfer(t,d+'/front.json');await mark(t,d,'imported');
 const data=JSON.parse(fs.readFileSync(d+'/imported.json'));const source=JSON.parse(fs.readFileSync(d+'/front.json'));
 const same=eq(data,source);enterLog(t,'compare before editing',{same,pages:data.pages.map(p=>[p.name,p.stickers.map(i=>i.id)])});
 await choose(t,/^Guest/);await shot(t.p,d+'/phone-guest');await set(t,'Width',86.5);await mark(t,d,'phone-edit');await actBtn(t,'Undo');await mark(t,d,'phone-undo');
 await reopen(t,d+'/phone');await download(t,d+'/phone-reopened.json')
 }catch(e){write(d+'/phone-failure.txt',e.stack);await shot(t.p,d+'/phone-failure');console.log(a,'phone failure',e.message.slice(0,150))}
 finally{await t.ctx.close()}
}
async function task(open,b,a){
 const d=base+'/'+a;mkdir(d);const s=await open(a,ports[0]);s.log=d+'/route.json';
 try{
 await mark(s,d,'initial');await shortEdit(s,d);await mark(s,d,'team');console.log(a,'initial/team');
 await set(s,'X',100);await mark(s,d,'overlap');await actBtn(s,'Undo');await mark(s,d,'overlap-undo');
 await set(s,'X',117);await mark(s,d,'outside');await actBtn(s,'Undo');await mark(s,d,'outside-undo');
 console.log(a,'warnings');
 await choose(s,/^Guest/);await shot(s.p,d+'/guest-before');
 await drag(s,'center',-3,3);await mark(s,d,'guest-drag');
 await drag(s,'edge',-2.5,0);await mark(s,d,'guest-edge');
 await actBtn(s,'Undo');await mark(s,d,'edge-undo');
 await set(s,'X',110);await set(s,'Y',108);await set(s,'Width',87.5);await set(s,'Height',39.5);await mark(s,d,'guest-fields');
 await reopen(s,d+'/guest');await mark(s,d,'guest-reopen');
 console.log(a,'guest');
 await choose(s,/^Info/);await shot(s.p,d+'/info-before');await actBtn(s,/Rotate right 90/);
 const transform=await s.p.locator('#paper [data-id="info"]').getAttribute('transform');enterLog(s,'Info.transform',transform);
 await mark(s,d,'info-90');await download(s,d+'/info.svg',true);await svgLook(b,d+'/info');await actBtn(s,'Undo');await mark(s,d,'info-undo');
 console.log(a,'info');
 await choose(s,/team B/);await mark(s,d,'front');await proof(s,b,d,'front');console.log(a,'front');
 await actBtn(s,/^Spare/);await mark(s,d,'spare');await proof(s,b,d,'spare');console.log(a,'spare');
 await set(s,'Printed date','2028-08-12');await mark(s,d,'spare-date');await actBtn(s,'Undo');await mark(s,d,'spare-undo');
 await reopen(s,d+'/spare-tab');await mark(s,d,'spare-reopen');
 await transfer(s,base+'/new.json');await mark(s,d,'new');await actBtn(s,'Undo');await mark(s,d,'restored');
 await s.p.close();s.p=await s.load();await mark(s,d,'returned');
 console.log(a,'restore');
 }catch(e){write(d+'/failure.txt',e.stack);await shot(s.p,d+'/failure');console.log(a,'failure',e.message.slice(0,220))}
 finally{await s.ctx.close()}
 if(fs.existsSync(d+'/front.json'))await phone(open,a,d);
}
make(async(open,b)=>{for(const a of names){if(process.argv[3]&&!new RegExp(process.argv[3]).test(a))continue;await task(open,b,a);console.log(a,'end')}})
