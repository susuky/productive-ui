const {chromium}=require('playwright'), fs=require('node:fs'), path=require('node:path'), http=require('node:http'), {execFileSync}=require('node:child_process');
const dir=__dirname, packet=JSON.parse(fs.readFileSync(path.join(dir,'review.json'))), out=file=>path.join(dir,file);
const n=+packet.id.slice(-2), observations={id:packet.id,browser:'',runs:[]};
async function review(browser,side,view){
  const root=path.dirname(out(packet.sides[side].entry)),[width,height]=packet.viewports[view],phone=view!=='desktop';
  const server=http.createServer((req,res)=>{
    const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
    res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.png':'image/png'})[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port, entry=origin+'/'+path.basename(packet.sides[side].entry);
  const run={side,view,events:[]},note=(event,data)=>run.events.push([event,data]),prefix=side+'-'+view+'-';
  observations.runs.push(run);
  let ctx,p;
  const fresh=async(options={},uri=entry)=>{
    if(ctx)await ctx.close();
    ctx=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,...options});
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')||r.request().url().startsWith('file:')?r.continue():r.abort());
    p=await ctx.newPage(); p.setDefaultTimeout(2600);
    p.on('dialog',async d=>{note('dialog',d.message());await d.accept()});
    await p.goto(uri); await pause();
  };
  const pause=async(ms=160)=>p.waitForTimeout(ms), body=async()=>p.locator('body').innerText(), snap=async()=>p.locator('body').ariaSnapshot();
  const btn=name=>p.getByRole('button',{name}), go=loc=>phone?loc.tap():loc.click(), key=k=>p.keyboard.press(k);
  const focus=()=>p.evaluate(()=>{const el=document.activeElement,s=getComputedStyle(el);return [el.getAttribute('aria-label')||el.innerText?.slice(0,42)||el.type,s.outline,s.boxShadow,el.matches(':focus-visible')]});
  const state=async label=>{await pause(90);note(label,{text:(await body()).replace(/\s+/g,' ').trim(),width:await p.evaluate(()=>document.documentElement.scrollWidth),scroll:await p.evaluate(()=>scrollY)})};
  const getFile=async(loc,file)=>{const [dl]=await Promise.all([p.waitForEvent('download'),go(loc)]);const target=out(prefix+file);await dl.saveAs(target);note('download',[dl.suggestedFilename(),prefix+file]);return target};
  const openFile=async (loc,file)=>{const [u]=await Promise.all([p.waitForEvent('filechooser'),go(loc)]);await u.setFiles(file);await pause(180)};
  try{
    await fresh();

    const scanner=await browser.newPage({offline:true});
    try{
    await scanner.addScriptTag({path:'/home/nvidia/ping/productive-ui/evidence/fourth-fixture-controls/trail-signs/jsqr/jsQR.js'});
    const readQR=(file,grid=1)=>scanner.evaluate(async ([uri,grid])=>{
      const img=new Image();img.src=uri;await img.decode();const w=Math.round(img.width/grid),h=Math.round(img.height/grid),c=document.createElement('canvas');
      c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true}),codes=[];
      for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){
        g.fillStyle='white';g.fillRect(0,0,w,h);g.drawImage(img,-x*w,-y*h);
        codes.push(jsQR(g.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'})?.data??null)
      }
      return codes
    },[file,grid]);
    const png=b=>'data:image/png;base64,'+b.toString('base64');
    const preview=async label=>{const values=[];for(const el of await p.getByRole('img',{name:/QR code for T0/}).all())values.push(...await readQR(png(await el.screenshot())));note(label,values)};
    await state('start');await preview('read original preview pixels');
    const edit=()=>btn(/^Edit T03/),caption=()=>p.getByRole('textbox',{name:/Caption/}),content=()=>p.getByRole('textbox',{name:/field note/}),dialog=()=>p.getByRole('dialog');
    const nextCaption='Otter bend · Est',nextNote='Café – rive est.\nÉcoutez ! & « eau »';
    if(!phone){
      const tabs=[];for(let i=0;i<9;i++){await key('Tab');tabs.push(await focus());if(await edit().evaluate(el=>el===document.activeElement))break}
      note('tab to edit T03',tabs);await key('Enter')
    }else await go(edit());
    await caption().fill('Discard this');await content().fill('draft');
    if(phone)await go(btn(/^Cancel/));else await key('Escape');
    await state('cancel both edits');
    await go(edit());note('values on reopening editor',await dialog().ariaSnapshot());
    await caption().fill('');await go(btn(/^Save/));note('empty caption',await dialog().ariaSnapshot());
    await caption().fill(nextCaption);await content().fill('');await go(btn(/^Save/));note('empty code',await dialog().ariaSnapshot());
    await go(btn(/^Cancel/));await go(edit());note('last saved after refusals',await dialog().ariaSnapshot());
    await caption().fill(nextCaption);await content().fill(nextNote);await go(btn(/^Save/));
    await state('save T03');await p.reload();await pause();await state('reopen');await preview('read saved preview pixels');
    if(view==='mobile')return;
    await go(btn(/^Single/));await state('generator');
    const text=p.getByRole('textbox',{name:/^Text/});await text.fill('Heron test 27');await state('live update');
    const option=async name=>{const r=p.getByRole('radio',{name});if(phone)await go(p.getByText(name).first());else await r.press('Space')};
    await option(/^Quartile/);await p.getByRole('checkbox').press('Space');
    for(const [name,value] of [[/Minimum/,'3'],[/Maximum/,'7'],[/Mask/,'2'],[/Border/,'5'],[/Scale/,'9']])await p.getByRole('spinbutton',{name}).fill(value);
    for(const [name,value] of [[/Light/,'#FFFDEE'],[/Dark/,'#102020']])await p.getByRole('textbox',{name}).fill(value);
    await key('Tab');await pause();note('generator controls',(await snap()).split('\n').filter(t=>/spinbutton|checkbox|radio |textbox |character count/.test(t)));
    for(const fmt of ['PNG','SVG']){
      if(fmt==='SVG')await option(/^Vector/);
      const file=await getFile(p.getByRole('link',{name:new RegExp('Download '+fmt)}),'single.'+fmt.toLowerCase());
      const uri='data:image/'+(fmt==='PNG'?'png':'svg+xml')+';base64,'+fs.readFileSync(file).toString('base64');
      note(fmt+' read',await readQR(uri));
    }
    await go(btn(/^Trail signs/));await state('return from generator');await preview('read signs after generator');
    const file=await getFile(btn(/^Download/),'signs.html');
    await fresh({offline:true,viewport:{width:1056,height:1300},isMobile:false},require('node:url').pathToFileURL(file).href);
    await state('fresh offline file');await p.emulateMedia({media:'print'});
    const pdf=await p.pdf({format:'A4',preferCSSPageSize:true,printBackground:false});
    const poppler=(cmd,args)=>execFileSync(cmd,args,{input:pdf,maxBuffer:12*1024*1024});
    note('page',poppler('pdfinfo',['-']).toString().split('\n').filter(l=>/Pages:|Page size/.test(l)));
    note('print text',poppler('pdftotext',['-layout','-','-']).toString().trim());
    const rendered=poppler('pdftoppm',['-r','144','-singlefile','-png','-']);
    note('read printed quadrants in order',await readQR(png(rendered),2));
    }finally{await scanner.close()}

  }catch(err){note('controller error',err.message.split('\n').slice(0,7)); console.log(prefix,err.message.split('\n').slice(0,4), (await snap().catch(()=>'' )).slice(-1800))}
  finally{if(ctx)await ctx.close();server.close();server.closeAllConnections()}
}
(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
  observations.browser=browser.version();
  try{
    for(const side of ['A','B'])for(const view of ["desktop","short","mobile"])await review(browser,side,view)
  }finally{await browser.close()}
  fs.writeFileSync(out('observations.json'),JSON.stringify(observations,null,2)+'\n');for(const r of observations.runs)console.log(r.side,r.view,r.events.length,r.events.filter(e=>e[0]==='controller error'))
})().catch(e=>{console.error(e);process.exitCode=1});
