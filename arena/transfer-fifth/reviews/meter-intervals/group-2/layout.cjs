const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});const logs=[];
try{
for(const alias of ['Z19','Z27','Z29','Z10']){
for(const [width,height] of [[1440,900],[390,640],[320,480]]){
 const c=await b.newContext({locale:'en-US',viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
 const p=await c.newPage();await p.goto(pathToFileURL(path.resolve(__dirname,'../..',alias,'index.html')).href);await p.evaluate(()=>document.fonts.ready);
 const UI=await p.evaluate(()=>{const regions=[...document.querySelectorAll('h1,h2,h3,button,input,textarea,select,th,td,svg text, [role=row],tr')].filter(e=>e.getClientRects().length).map(e=>{const {x,y,width,height}=e.getBoundingClientRect();return [e.tagName,(e.getAttribute('aria-label')||e.innerText||e.textContent).trim().slice(0,120),x,y,width,height,getComputedStyle(e).fontSize]});return {scrollWidth:document.documentElement.scrollWidth,viewport:[innerWidth,innerHeight],text:document.body.innerText,regions}});logs.push({alias,...UI});console.log(alias,width,UI.scrollWidth,UI.regions.filter(r=>r[0]=='BUTTON'&&/Edit/.test(r[1])&&r[3]+r[5]<=height).map(r=>[r[1].slice(0,12),r[3]]));await c.close()
}
}
fs.writeFileSync(path.join(__dirname,'layout.json'),JSON.stringify(logs,null,2))
}finally{await b.close()}})()
