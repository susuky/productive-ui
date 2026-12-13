const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const chrome=process.env.CHROME||path.join(require('node:os').homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
(async()=>{
 const browser=await chromium.launch({executablePath:chrome,headless:true});
 try{
 const rows=[];
 for(const a of ['Z16','Z24','Z12','Z08'])for(const [width,height] of [[1440,900],[390,640],[320,480]]){
  const ctx=await browser.newContext({locale:'en-US',isMobile:width<500,hasTouch:width<500,viewport:{width,height}}),p=await ctx.newPage();
  await p.goto(pathToFileURL(path.resolve(__dirname,'../..',a,'index.html')).href);
  const edits=p.locator('button:visible').filter({hasText:/Edit/});
  const bounds=await edits.evaluateAll(els=>els.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
  const beginning=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,document.body.innerText.slice(0,380)]);
  const el=edits.first();
  if(bounds.length)await el[width<500?'tap':'click']();
  const note=p.locator('textarea:visible').first();
  if(await note.count()){await note[width<500?'tap':'click']();await note.fill('one\ntwo');}
  const dialog=await p.evaluate(()=>Array.from(document.querySelectorAll('textarea, button')).filter(e=>e.getBoundingClientRect().width&&(e.tagName==='TEXTAREA'||e.innerText==='Save')).map(e=>({tag:e.tagName,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom,parent:e.closest('dialog')?.getBoundingClientRect().bottom})));
  const observed=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../visual',a,width+'x'+height,'observed.json'))).states.map(s=>[s.state,s.scroll,s.fields.filter(f=>f.focused).map(f=>[f.id,f.value])]);
  rows.push({a,width,height,bounds,beginning,dialog,observed});
  console.log(a,width,beginning.slice(0,2),bounds.length,bounds.filter(b=>b[1]+b[3]<=height).length,dialog);
  await ctx.close();
 }
 fs.writeFileSync(path.resolve(__dirname,'layout.json'),JSON.stringify(rows,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
