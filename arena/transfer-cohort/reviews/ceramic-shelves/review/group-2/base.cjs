const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'), cfg=require(path.join(root,'comparison.json')), specs=require(path.join(root,'checks.json')), fixture=require(path.join(root,'original/load.json'));
const group=Number(path.basename(__dirname).split('-')[1]),names=cfg.groups.find(g=>g.group===group).entries.map(e=>e.alias);
const dir=process.env.REPLAY_OUT ? path.resolve(process.env.REPLAY_OUT,'group-'+group):__dirname;
function place(name){const f=path.join(dir,name);fs.mkdirSync(path.dirname(f),{recursive:true});return f}
const write=(name,obj)=>fs.writeFileSync(place(name),JSON.stringify(obj,null,2)+'\n');
async function start(browser,a,w,h){
const ctx=await browser.newContext({acceptDownloads:true,viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,locale:'en-US',deviceScaleFactor:1});
const p=await ctx.newPage();p.setDefaultTimeout(2400);p.on('pageerror',e=>console.log('BrowserError',a,e.message));
await p.goto(pathToFileURL(path.join(root,a,'index.html')).href);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(120);return p}
const launch=()=>chromium.launch({headless:true,args:['--disable-gpu','--disable-dev-shm-usage']});
const snap=(p,name)=>p.screenshot({path:place(name),animations:'disabled',fullPage:false});
const ui=async p=>p.evaluate(()=>[...document.querySelectorAll('button,[tabindex],input,select,textarea,[role=button],a,summary,[role=radio]')].filter(x=>x.getBoundingClientRect().height&&getComputedStyle(x).visibility!=='hidden').map(x=>[x.tagName,(x.getAttribute('aria-label')||x.innerText||x.getAttribute('title')||x.textContent||'').trim().replace(/\s+/g,' ').slice(0,80),x.id,x.name,x.value,Math.round(x.getBoundingClientRect().y),x.disabled?'disabled':''].filter(Boolean).join(' ')));
module.exports={fs,path,root,cfg,specs,fixture,group,names,dir,place,write,start,launch,snap,ui};
