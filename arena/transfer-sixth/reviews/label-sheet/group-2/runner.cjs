const {chromium}=require('playwright'),fs=require('node:fs'),p=require('node:path');
const root=p.resolve(__dirname,'../..'), aliases=['Y29','Y23','Y12','Y03'], sizes=[[1440,900],[390,640],[320,480]];
const exe=process.env.CHROME || '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const launch=()=>chromium.launch({executablePath:exe,headless:true,args:['--disable-gpu','--no-sandbox']});
const origin='http://product.test/';
const write=(file,obj)=>fs.writeFileSync(file,JSON.stringify(obj,null,2));
const ctx=async(b,w,h,alias,errors=[])=>{
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:w<500,hasTouch:w<500,locale:'en-US',serviceWorkers:'block',acceptDownloads:true});
 await c.route('**/*',async route=>{
  const u=route.request().url();
  if(!u.startsWith(origin)) {errors.push({outside:u});return route.abort()}
  const f=p.join(root,typeof alias==='function'?alias():alias,decodeURIComponent(new URL(u).pathname).slice(1)||'index.html');
  if(!fs.existsSync(f))return route.fulfill({status:u.endsWith('favicon.ico')?204:404,body:''});
  await route.fulfill({path:f})
 });
 c.on('page',page=>{page.setDefaultTimeout(2500);page.on('pageerror',e=>errors.push({error:String(e)}));page.on('console',m=>{if(m.type()==='error')errors.push({console:m.text()})})});
 return c;
};
const view=page=>page.evaluate(()=>({innerWidth,innerHeight,devicePixelRatio,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},overflow:document.documentElement.scrollWidth,scrollX,scrollY}));
const controls=page=>page.locator('input,textarea,button,select,[role="button"],[role="menuitem"],[role="option"],[role="tab"]').evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length||n.type==='file').map(n=>[n.tagName.toLowerCase(),n.id,n.name,n.type==='file'?'file':'',n.getAttribute('aria-label'),n.title,n.innerText?.trim().replaceAll('\n','/').slice(0,60),n.value].filter(Boolean).join('|')));
module.exports={fs,p,root,aliases,sizes,launch,origin,write,ctx,view,controls};
