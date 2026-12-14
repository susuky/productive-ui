const fs=require('node:fs'), path=require('node:path'),{chromium}=require('playwright');
const basedir=path.resolve(__dirname,'../..'), order=['Y05','Y09','Y10','Y01'],sizes=[[1440,900],[390,640],[320,480]];
const save=(dir,file,data)=>{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,file),typeof data==='string'?data:JSON.stringify(data,null,2))};
const dirfile=(app,name)=>path.join(basedir,app,name);
async function start(browser,app,sz,dir){
 const [width,height]=sz,m=width<900, ctx=await browser.newContext({locale:'en-US',deviceScaleFactor:1,isMobile:m,hasTouch:m,viewport:{width,height},serviceWorkers:'block',acceptDownloads:true});
 const log={app,sz,events:[],errors:[],blocked:[]},root={current:app};
 await ctx.route('**/*',async r=>{let u=new URL(r.request().url());if(u.origin!=='http://product.test'){log.blocked.push(u.href);await r.abort();return}
 let file=dirfile(root.current,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname));
 if(!fs.existsSync(file))return r.fulfill({status:404,body:''});return r.fulfill({path:file})});
 const p=await ctx.newPage();p.on('pageerror',e=>log.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())});p.setDefaultTimeout(1800);
 fs.mkdirSync(dir,{recursive:true});await p.goto('http://product.test/');
 const vis=q=>p.locator(q).filter({visible:true});
 const vp=()=>p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},language:navigator.language,maxTouchPoints:navigator.maxTouchPoints}));log.viewport=await vp();
 const click=async (q,name='')=>{const l=typeof q==='string'?vis(q):q;log.events.push([m?'tap':'click',name||String(l)]);return m?l.tap():l.click()};
 const press=async key=>{log.events.push(['key',key]);await p.keyboard.press(key)};
 const type=async(q,value,leave='Tab')=>{await click(q);await press('Control+a');log.events.push(['type',String(value)]);await p.keyboard.type(String(value));if(leave)await press(leave)};
 const snap=async(name)=>{let img=path.join(dir,name+'.png');await p.screenshot({path:img});log.events.push(['screenshot',img]);return img};
 const finish=async()=>{save(dir,'interaction.json',log);await ctx.close()};
 return {ctx,p,app,root,m,dir,log,vis,vp,click,press,type,snap,finish}
}
module.exports={fs,path,chromium,basedir,order,sizes,save,dirfile,start};
