const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'look-'+Date.now());fs.mkdirSync(out);fs.copyFileSync(__filename,path.join(out,'source.cjs'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
 for(const z of ['Z15','Z35','Z07','Z14'])for(const [width,height] of [[1440,900],[390,640],[320,480]]){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1,locale:'en-US',timezoneId:'UTC'});
 const p=await ctx.newPage();p.setDefaultTimeout(2500);
 const base=path.join(out,z+'-'+width), states=[];
 async function take(name){
  await p.waitForTimeout(100);await p.screenshot({path:base+'-'+name+'.png'});
  states.push(await p.evaluate(name=>({name,w:innerWidth,sw:document.documentElement.scrollWidth,h:innerHeight,sy:scrollY,focus:document.activeElement?.id,controls:[...document.querySelectorAll('select,button,input,textarea')].filter(el=>el.getClientRects().length).map(el=>{let r=el.getBoundingClientRect();return [el.id,el.getAttribute('aria-label')||el.innerText||el.title||el.value,r.top,r.bottom,r.left,r.right]})}),name));
 }
 try{
  await p.goto(require('url').pathToFileURL(path.join(root,z,'index.html')).href);await take('house');
  const action=width<500?'tap':'click';const edit=p.getByRole('button',{name:/edit/i}).first();await edit[action]();await p.locator('textarea:visible').first()[action]();await p.locator('textarea:visible').first().fill('照片, "北門"\n已核');await take('note');
 }catch(e){states.push({error:String(e)});}
 fs.writeFileSync(base+'.json',JSON.stringify(states,null,2));console.log(z,width,states[0]?.sw,states[0]?.controls?.filter(a=>/edit/i.test(a[1])&&a[3]<height).length,states[1]?.controls?.filter(a=>/save/i.test(a[1])).map(a=>a.slice(0,4)),states.at(-1)?.error?.slice(0,120)||'');await ctx.close();
 }
 await browser.close();console.log(path.basename(out))
})();
