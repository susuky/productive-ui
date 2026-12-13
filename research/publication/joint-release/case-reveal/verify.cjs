const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const out=path.resolve(process.env.REVEAL_OUTPUT||'research/publication/joint-release/case-reveal/local');await fs.mkdir(out,{recursive:true});
 const text=await fs.readFile('docs/cases/product-data.js','utf8'),products=JSON.parse(text.slice(text.indexOf('[')).trim().replace(/;$/,''));
 async function edge(page,width,context,record){
  const actual=await page.evaluate(()=>{
   const knob=document.querySelector('.reveal-line>span').getBoundingClientRect();const root=document.documentElement;
   const frame=document.getElementById('product-shots').getBoundingClientRect();const value=Number(document.getElementById('reveal-position').value);
   const line=parseFloat(getComputedStyle(document.querySelector('.reveal-line'),'::before').left);
   const clip=getComputedStyle(document.querySelector('figure[data-phase=after]')).clipPath;
   window.scrollTo({left:100,behavior:'instant'});const maxScrollX=scrollX;window.scrollTo({left:0,behavior:'instant'});
   return {scrollWidth:root.scrollWidth,innerWidth,handleLeft:knob.left,handleRight:knob.right,value,line,frameWidth:frame.width,clip,maxScrollX};
  });
  assert.ok(actual.scrollWidth<=width+1,JSON.stringify(actual));assert.ok(actual.handleLeft-7>=0);assert.ok(actual.handleRight+7<=width);
  assert.equal(actual.maxScrollX,0);assert.ok(Math.abs(actual.line-actual.frameWidth*actual.value/100)<=1);assert.ok(actual.clip.includes(actual.value+'%'));
  result.edges.push({...record,width,context,actual,passed:true});
 }
 const views=products.flatMap(p=>p.views.map(v=>({product:p.id,view:v.id})));const chosen=[0,391,782].map(index=>({index:index+1,...views[index]}));
 let server,browser,base=process.env.PUBLIC_URL;const result={startedAt:new Date().toISOString(),source:base||'local maintained docs',checks:[],edges:[]};
 try{
  if(!base){server=http.createServer(async(req,res)=>{try{let pathname=decodeURIComponent(new URL(req.url,'http://local').pathname);if(pathname.endsWith('/'))pathname+='index.html';const file=path.join(process.cwd(),'docs',pathname);const body=await fs.readFile(file);res.writeHead(200,{'content-type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream')}).end(body)}catch{res.writeHead(404).end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/';}
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});result.browser=browser.version();const page=await browser.newPage({viewport:{width:1440,height:900},hasTouch:true,reducedMotion:'reduce'});
  for(const [width,height] of [[1440,900],[390,844],[320,568]]){
   await page.setViewportSize({width,height});
   for(const item of chosen){
    await page.goto(base+'cases/?case='+item.product+'&view='+encodeURIComponent(item.view)+'&mode=compare');
    await page.waitForFunction(()=>['before-image','after-image'].every(id=>{const i=document.getElementById(id);return i.complete&&i.naturalWidth>0}));
    const divider=page.locator('#reveal-position');
    for(const mode of ['Before','After']){
     const endpoint=mode==='Before'?100:0;await divider.focus();await page.keyboard.press(endpoint?'End':'Home');assert.equal(await divider.inputValue(),String(endpoint));assert.equal(await divider.getAttribute('aria-valuetext'),endpoint+' percent before, '+(100-endpoint)+' percent after');
     await edge(page,width,'desktop viewport',{...item,height,endpoint});
     await page.getByRole('button',{name:mode,exact:true}).click();await page.getByRole('button',{name:'Compare',exact:true}).click();
     const actual=await divider.evaluate(i=>({value:i.value,text:i.getAttribute('aria-valuetext'),visible:document.getElementById('product-shots').style.getPropertyValue('--reveal')}));
     assert.deepEqual(actual,{value:'50',text:'50 percent before, 50 percent after',visible:'50%'});
     result.checks.push({...item,width,height,sequence:'End → '+mode+' → Compare',actual,passed:true});
    }
    await page.screenshot({path:path.join(out,item.index+'-'+width+'.jpg'),type:'jpeg',quality:75});
   }
  }
  for(const mobile of [false,true])for(const [width,height,product,view] of [[320,568,'silver-room','narrow'],[390,844,'atlas','hrv-phone-12']]){
   const phone=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:true,reducedMotion:'reduce'});
   await phone.goto(base+'cases/?case='+product+'&view='+view+'&mode=compare');
   await phone.waitForFunction(()=>['before-image','after-image'].every(id=>{const i=document.getElementById(id);return i.complete&&i.naturalWidth>0}));
   for(const key of ['Home','End']){await phone.locator('#reveal-position').focus();await phone.keyboard.press(key);await edge(phone,width,mobile?'mobile emulation':'desktop narrow',{product,view,height,key});}
   await phone.screenshot({path:path.join(out,'edge-'+product+'-'+width+'-'+mobile+'.jpg'),type:'jpeg',quality:75});await phone.close();
  }
  result.status='passed';
 }catch(e){result.status='failed';result.failure=String(e.stack||e);process.exitCode=1}
 finally{if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));result.completedAt=new Date().toISOString();await fs.writeFile(path.join(out,'result.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));}
})();
