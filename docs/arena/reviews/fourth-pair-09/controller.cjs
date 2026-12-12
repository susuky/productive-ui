const fs=require('node:fs'), http=require('node:http'), path=require('node:path'),{chromium}=require('playwright');
async function run(dir,operation){
  const review=JSON.parse(fs.readFileSync(path.join(dir,"review.json"))), server=http.createServer((req,res)=>{
    const url=new URL(req.url,"http://localhost"), [,side,...tail]=url.pathname.split("/");
    if(!review.sides[side])return res.writeHead(404).end();
    const root=path.dirname(path.join(dir,review.sides[side].entry)), item=path.join(root,decodeURIComponent(tail.join("/"))||"index.html");
    if(!item.startsWith(root+"/"))return res.writeHead(404).end();
    const type={'.json':'application/json','.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
    fs.readFile(item,(err,b)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':type[path.extname(item)]||'application/octet-stream'}).end(b));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try {
    browser=await chromium.launch({executablePath:"/usr/bin/google-chrome",headless:true,args:['--disable-dev-shm-usage']});
    for(const side of ['A','B']){
      const entry='http://127.0.0.1:'+server.address().port+'/'+side+'/index.html';
      const fresh=async (view='desktop',opts={})=>{
        const [width,height]=review.viewports[view], c=await browser.newContext({viewport:{width,height},isMobile:view!=='desktop',hasTouch:view!=='desktop',acceptDownloads:true,...opts});
        await c.route('**/*',r=>/^(?:file:|data:|blob:|http:\/\/127\.0\.0\.1:)/.test(r.request().url())?r.continue():r.abort());
        const p=await c.newPage();p.setDefaultTimeout(3000);return p
      };
      try{await operation({review,side,entry,fresh,dir,browser})}catch(e){console.error(review.id,side,e.message);process.exitCode=1}
    }
  } finally {await browser?.close();server.closeAllConnections();server.close()}
}

const {pathToFileURL}=require('node:url'), {execFileSync}=require('node:child_process');
const decoder="/home/nvidia/ping/productive-ui/evidence/fourth-fixture-controls/trail-signs/jsqr/jsQR.js";
async function scan(reader,image,parts=1,mime='image/png'){
  return reader.evaluate(async ([data,parts])=>{
    const image=new Image();image.src=data;await image.decode();
    const canvas=document.createElement('canvas'), c=canvas.getContext('2d',{willReadFrequently:true});
    const w=canvas.width=parts===2?Math.floor(image.width/2):560,h=canvas.height=parts===2?Math.floor(image.height/2):560;
    const codes=[];
    for(let y=0;y<parts;y++)for(let x=0;x<parts;x++){
      c.imageSmoothingEnabled=false;c.fillStyle='white';c.fillRect(0,0,w,h);
      if(parts===1)c.drawImage(image,0,0,w,h);else c.drawImage(image,x*image.width/parts,y*image.height/parts,image.width/parts,image.height/parts,0,0,w,h);
      const match=jsQR(c.getImageData(0,0,w,h).data,w,h);
      codes.push(match?.data??null)
    }
    return {pixelWidth:image.width,pixelHeight:image.height,codes}
  },['data:'+mime+';base64,'+image.toString('base64'),parts])
}

const obs={}, read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const noteFile=path.join(__dirname,'observations.json');
const compact=s=>s.replace(/\s+/g,' ').trim();
async function evaluateSide({fresh,side,entry,review,browser,dir}){
  const observations=obs[side]={browser:browser.version()};
  for(const view of ['desktop','short','mobile']){
    let p=await fresh(view), log=observations[view]=[], touch=view!=='desktop';
    const b=name=>p.getByRole('button',{name}), t=name=>p.getByRole('textbox',{name});
    const act=async el=>touch?el.tap():el.press('Enter');
    const mark=async (label,extra={})=>{
      const geo=await p.evaluate(()=>({width:document.documentElement.scrollWidth,y:scrollY}));
      log.push({label,...geo,...extra})
    };
    const tab=async count=>{const chain=[];for(let i=0;i<count;i++){
      await p.keyboard.press('Tab');chain.push(await p.evaluate(()=>{const a=document.activeElement;
        return [a.getAttribute('aria-label')||a.innerText||a.tagName,a.matches(':focus-visible')]}))
    }return chain};
    const getFile=async (control,name)=>{
      const [dl]=await Promise.all([p.waitForEvent('download'),act(control)]);
      const file=path.join(dir,side+'-'+name);
      await dl.saveAs(file);await mark('Download',{name:path.basename(file),suggested:dl.suggestedFilename()});return file
    };
    const visit=async()=>{await p.goto(entry);await p.waitForTimeout(230)};
    try{
      await visit();
      await mark('Initial',{focusTabStops:touch?undefined:await tab(3)});

      const reader=await fresh('desktop',{offline:true});await reader.addScriptTag({path:decoder});
      const preview=async label=>{
        const signs=[];for(let i=1;i<=4;i++){
          const im=p.getByRole('img',{name:'QR code for T0'+i});signs.push(await scan(reader,await im.screenshot()))
        }
        await mark(label,{text:await p.locator('main').innerText(),signs});
      };
      const edit=async()=>act(b(/Edit T03/)), caption=t(/Caption/), payload=t(/content/), save=async()=>act(b(/^Save/));
      await preview('Initial signs');
      await edit();await mark('Open third stop',{bounds:await p.getByRole('dialog').boundingBox(),actions:await b(/^Save/).boundingBox()});
      await caption.fill('Unwanted draft');await payload.fill('Discard me');await act(b(/^Cancel/));
      await edit();await mark('After cancel',{caption:await caption.inputValue(),payload:await payload.inputValue()});
      await caption.fill('');await save();await mark('Blank caption',{message:await p.getByRole('dialog').innerText()});
      await caption.fill('Otter bend · Ouest');await payload.fill('');await save();await mark('Blank code',{message:await p.getByRole('dialog').innerText()});
      await act(b(/^Cancel/));await edit();await mark('Reopened after rejected edits',{caption:await caption.inputValue(),payload:await payload.inputValue()});
      await caption.fill('Otter bend · Ouest');await payload.fill("À l’eau, écoutez !\nQuai 3 & pont ?");await save();
      await p.reload();await p.waitForTimeout(230);await preview('Saved and reloaded');
      if(view==='mobile'){await reader.context().close();continue}
      await act(b(/^Single/));await t(/^Text/).fill('Heron test 42');
      await mark('Single code default',{text:compact(await p.locator('main').innerText())});
      for(const ctl of [p.getByRole('radio',{name:/Quartile/}),p.getByRole('checkbox',{name:/Boost/})]){
        if(touch)await ctl.tap();else await ctl.press('Space')
      }
      for(const [name,value] of [[/Minimum/,4],[/Maximum/,9],[/Mask/,3],[/Border/,5],[/Scale/,7]])await p.getByRole('spinbutton',{name}).fill(String(value));
      await t(/Light color/).fill('#FFFBE9');await t(/Dark color/).fill('#0D2440');await p.keyboard.press('Tab');
      await mark('Customized single code',{text:compact(await p.locator('main').innerText())});
      for(const ext of ['PNG','SVG']){
        if(ext==='SVG'){const vector=p.getByRole('radio',{name:/SVG/});if(touch)await vector.tap();else await vector.press('Space')}
        if(view==='desktop'){
          const file=await getFile(p.getByRole('link',{name:'Download '+ext}),'single.'+ext.toLowerCase());
          if(ext==='SVG'){
            const svg=await fresh('desktop',{offline:true,viewport:{width:516,height:516}});
            await svg.goto(pathToFileURL(file).href);
            await mark('SVG rendered at 516px',await scan(reader,await svg.screenshot()));
            await svg.context().close();
          }else await mark('PNG decode',await scan(reader,fs.readFileSync(file)))
        }
      }
      await act(b(/^Trail signs/));await preview('Return from single mode');
      if(view==='desktop'){
        const html=await getFile(b(/Download.*HTML/),'signs.html');
        const offline=await fresh('desktop',{offline:true});
        await offline.goto(pathToFileURL(html).href);
        const pdf=await offline.pdf({format:'A4',preferCSSPageSize:true,printBackground:false});
        const pipe=(tool,args)=>execFileSync(tool,args,{input:pdf,maxBuffer:18e6});
        const info=String(pipe('pdfinfo',['-'])).split('\n').filter(s=>/^Pages:|^Page size:/.test(s));
        const raster=pipe('pdftoppm',['-r','150','-singlefile','-png','-']);
        await mark('Fresh offline print',{offline:await offline.locator('body').innerText(),printed:String(pipe('pdftotext',['-layout','-','-'])),info,printScan:await scan(reader,raster,2)});
        await offline.context().close();
      }
      await reader.context().close();

    }catch(e){console.error(side,view,e.message);log.push({error:e.message,ui:(await p.locator('body').ariaSnapshot()).slice(-1100)});process.exitCode=1}
    finally{await p.context().close();fs.writeFileSync(noteFile,JSON.stringify(obs,null,2)+'\n');console.log(side,view,log.length,log.at(-1).label)}
  }
}
run(__dirname,evaluateSide);
