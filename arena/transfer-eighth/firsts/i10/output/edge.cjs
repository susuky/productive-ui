const {chromium}=require('playwright');
const {strict:assert}=require('node:assert');
const fs=require('node:fs'),http=require('node:http');
const target='output/'+process.argv[2];
fs.mkdirSync(target);
const log=(...d)=>{let line=JSON.stringify(d); console.log(line);fs.appendFileSync(target+'/edge.log',line+'\n')};
const server=http.createServer((req,res)=>{
 const name=req.url.split('/').pop()||'index.html';
 const MIME={html:'text/html',css:'text/css',js:'application/javascript',json:'application/json'}[name.split('.').pop()];
 if(MIME&&fs.existsSync('site/'+name))res.writeHead(200,{'content-type':MIME+'; charset=utf-8'}).end(fs.readFileSync('site/'+name));
 else res.writeHead(404).end();
});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 let browser;
 try {
  browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  const url='http://127.0.0.1:'+server.address().port+'/local/';
  const cues=JSON.parse(fs.readFileSync('input/show.json')).cues;
  const errors=[];
  for(const [width,height] of [[1440,900],[390,640],[320,480]]) {
   const phone=width<800;
   const page=await browser.newPage({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:phone,hasTouch:phone});
   page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
   await page.goto(url);
   await page.locator('.headline').waitFor();
   const overlap=[],overflow=[],decks=[];
   for(let i=0;i<cues.length;i++) {
     const cue=cues[i];
     const metrics=await page.evaluate(()=>{
      const $=s=>document.querySelector(s);
      const rect=s=>$(s)?.getBoundingClientRect();
      return [$('.headline h3').textContent,rect('.headline h3').right-rect('.diagram').left,rect('.diagram').width,document.documentElement.scrollWidth,$('.call-scroll').scrollWidth-$('.call-scroll').clientWidth,rect('.after')?.bottom-rect('.controls').top,rect('#go').bottom];
     });
     assert.equal(metrics[0],cue.department+' '+cue.number);
     if(metrics[1]>0&&metrics[2])overlap.push([cue.id,metrics[1]]);
     if(metrics[3]>width||metrics[4]>0||metrics[6]>height)overflow.push([cue.id,metrics.slice(3)]);
     if(metrics[5]>1)decks.push([cue.id,metrics[5]]);
     if(cue.id==='C-019'&&!phone) await page.screenshot({path:target+'/long-label.png'});
     if(phone)await page.locator('#go').tap();else await page.keyboard.press('Space');
   }
   const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+location.pathname)));
   assert.deepEqual(data.calledCueIds,cues.map(c=>c.id));assert.equal(data.nextCueId,null);
   log(width,'24 sequential calls in order, end reached', {overlap,overflow,firstOnDeckClipped:decks});
   await page.close();
  }
  log('errors',errors);
 } finally {await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
