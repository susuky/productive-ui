import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {chromium} from 'playwright';
const base=path.relative(process.cwd(),path.dirname(fileURLToPath(import.meta.url)));
const put=(name,data)=>fs.writeFile(path.join(base,name),data);
const asJson=data=>JSON.stringify(data,null,2)+'\n';
const source='skills/productive-ui/scripts/export-diagram.mjs';
const actors=[['B','宜庭'],['L','流通櫃臺'],['W','林海晴']];
const labels=Object.fromEntries(actors);
const actions=[
 ['SOLID','預約《潮間帶圖鑑》\n週三下午取書','B','L'],
 ['ALT_START','館內有書'],
 ['SOLID','調閱館藏','L','W'],
 ['OPT_START','預約人指定取書日'],
 ['DOTTED','已保留至週三\n請至一樓取書','W','L'],
 ['OPT_END',''],
 ['DOTTED','發送取書通知','L','B'],
 ['ALT_ELSE','館內無書'],
 ['DOTTED','登記候補','L','B'],
 ['ALT_END','']
];
const sequence={
 participants:actors.map(([id,description])=>({id,native_record:{description}})),
 events:actions.map(([kind,message,from,to],index)=>({kind,index,native_record:{message,from,to}}))
};
const title='圖書預約與取書',caption='有書時通知讀者取書，缺書時登記候補。';
const css='/* 港灣圖書館 */\n:root { --paper:#f9fbff; --ink:#153868; --muted:#264262; --line:#a6bfda; }\nh1 { color:#843d18; }\n.event-group {background:#e6effb;}\n';
const svg=[
 '<?xml version="1.0" encoding="UTF-8"?>',
 '<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="760" viewBox="0 0 1240 760">',
 '<defs><marker id="head" viewBox="0 0 12 12" refX="12" refY="6" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L12 6 L0 12 Z" fill="#a04419"/></marker></defs>',
 '<rect width="1240" height="760" fill="#fff"/>',
 '<g font-family="sans-serif" font-size="22" text-anchor="middle" fill="#14395b">',
 '<rect x="32" y="212" width="1176" height="522" rx="12" stroke="#7188a0" stroke-width="2" fill="#f6faff"/>',
 '<rect x="510" y="344" width="682" height="154" rx="8" stroke="#7188a0" stroke-width="2" fill="#e7eff8"/>',
 '<path d="M32 610 H1208" stroke="#7188a0" stroke-dasharray="10 5" stroke-width="2"/>',
 '<g text-anchor="start" font-weight="bold"><text x="160" y="247">條件 · 館內有書</text><text x="662" y="378">可選 · 預約人指定取書日</text><text x="160" y="645">其他情況 · 館內無書</text></g>',
 ...actors.map(([id,name],i)=>{
   const x=[118,620,1122][i];
   return '<path d="M'+x+' 84 V718" stroke="#94abc3" stroke-dasharray="7 5" stroke-width="2"/><rect x="'+(x-96)+'" y="18" width="192" height="66" rx="10" fill="#124b71"/><text font-size="26" x="'+x+'" y="60" fill="#fff">'+name+'</text>';
 }),
 ...[[0,118,620,184],[2,620,1122,317],[4,1122,620,471],[6,620,118,569],[8,620,118,697]].map(([i,x,to,y])=>{
   const lines=actions[i][1].split('\n');
   return lines.map((s,j)=>'<text x="'+((x+to)/2)+'" y="'+(y-17-(lines.length-1-j)*30)+'">'+s+'</text>').join('')+
    '<path d="M'+x+' '+y+' H'+to+'" fill="none" stroke="#a04419" stroke-width="3" marker-end="url(#head)"'+(actions[i][0]==='DOTTED'?' stroke-dasharray="10 5"':'')+'/>';
 }),
 '</g>','</svg>',''
].join('\n');
for (const s of ['input','same-folder','screens']) await fs.mkdir(path.join(base,s),{recursive:true});
await put('input/brand.css',css);
await put('input/library.svg',svg);
await put('same-folder/styles.css',css);
for(const mode of ['native','rendered']){
 const page={index:0,sequence,...(mode==='native'?{native_svg:svg}:{rendered_svg:path.join(base,'input/library.svg')})};
 await put('input/'+mode+'.json',asJson({pages:[page]}));
}
const tests=[
 ['first-1000','native',1000,'same-folder','same-folder/styles.css'],
 ['second-1280','native',1280,'same-folder','same-folder/styles.css'],
 ['separate-1000','rendered',1000,'separate-1000','input/brand.css'],
 ['plain-1000','native',1000,'plain-1000',null],
 ['phone-320','rendered',320,'phone-320',null]
];
const checks=[];
const browser=await chromium.launch({headless:true});
const read=p=>fs.readFile(p,'utf8');
try {
 for(const [name,mode,width,folder,brand] of tests){
  const out=path.join(base,folder),input=path.join(base,'input',mode+'.json');
  const args=[source,input,'--out',out,'--title',title,'--caption',caption,'--lang','zh-Hant','--width',String(width)];
  if(brand)args.push('--css',path.join(base,brand));
  const result=spawnSync(process.execPath,args,{encoding:'utf8'});
  if(result.status!==0)throw Error(result.stderr);
  await put(name+'-stdout.json',result.stdout);
  const file=n=>path.join(out,n);
  if(name==='first-1000')await fs.cp(out,path.join(base,name),{recursive:true,force:true});
  const manifest=JSON.parse(await read(file('delivery.json')));
  const styleName=folder==='same-folder'?'diagram.css':'styles.css';
  const sheet=await read(file(styleName));
  const files=(await fs.readdir(out)).sort();
  const expectFiles=['index.html','diagram.svg',styleName,'figure.png'].sort();
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const manifestOk=eq([...manifest.outputs].sort(),expectFiles)&&manifest.width===width&&manifest.sequence.events===10&&manifest.sequence.participants===3&&eq(manifest,JSON.parse(result.stdout));
  const passed={
   manifestOk, correctFiles:eq(files,[...expectFiles,'delivery.json',...(folder==='same-folder'?['styles.css']:[])].sort()),
   originalCssUnchanged:!brand||await read(path.join(base,brand))===css,
   oneBrandCopy:sheet.split(css).length===(brand?2:1),
   completeSvg:await read(file('diagram.svg'))===svg
  };
  const trace={name,mode,width,folder,brand,files,styles:manifest.outputs.filter(s=>s.endsWith('.css')),passed};
  const page=await browser.newPage({viewport:{width:1440,height:980}});
  try{
   for(const viewport of [1440,320]){
    const prefix=viewport===320?'phone':'desktop';
    await page.setViewportSize({width:viewport,height:980});
    await page.goto(pathToFileURL(file('index.html')).href);
    await page.evaluate(async()=>{await document.fonts.ready;await document.images[0].decode();});
    const shot=s=>path.join(base,'screens',name+'-'+prefix+s+'.png');
    await page.screenshot({path:shot(''),fullPage:true});
    const observed=await page.evaluate(()=>{
     const q=s=>document.querySelector(s);
     const rect=s=>q(s).getBoundingClientRect();
     const style=s=>getComputedStyle(q(s));
     const slot=q('.diagram-viewport');
     const steps=[...document.querySelectorAll('.event-step')];
     return {
      lang:document.documentElement.lang,css:q('link').getAttribute('href'),main:rect('main').width,
      mainMax:style('main').maxWidth,brandColor:style('h1').color,fit:document.documentElement.scrollWidth===innerWidth,
      image:rect('img').width,slot:slot.clientWidth,scroll:slot.scrollWidth,
      orderTop:rect('details').top,orderEnd:rect('details').bottom,figureTop:rect('figure').top,
      isOpen:q('details').open,link:q('figcaption a').textContent,
      events:[...document.querySelectorAll('[data-event-index]')].map(e=>[Number(e.dataset.eventIndex),e.dataset.eventKind]),
      messages:steps.map(e=>e.querySelector('.event-message').innerText),
      routes:steps.map(e=>[...e.querySelectorAll('.event-route span:not(.event-arrow)')].map(s=>s.innerText)),
      positions:steps.map(e=>e.getBoundingClientRect().y),
      branches:[...document.querySelectorAll('.branch-heading')].map(e=>e.lastChild.textContent),
      innerBranchSteps:[...document.querySelectorAll('.event-group .event-group .event-step')].map(e=>Number(e.dataset.eventIndex)),
      lines:steps.map(e=>{const p=e.querySelector('.event-message');return Math.round(p.getBoundingClientRect().height/parseFloat(getComputedStyle(p).lineHeight));}),
      messageSize:style('.event-message').fontSize,
      clipping:[...document.querySelectorAll('.event-route,.event-message,.branch-heading')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)
     };
    });
    trace[prefix]=observed;
    const messages=actions.filter(a=>a[2]);
    const locationOk=viewport===320?observed.orderEnd<=observed.figureTop&&observed.image===0:observed.orderTop>observed.figureTop&&observed.image===1240;
    passed[prefix+'Layout']=observed.lang==='zh-Hant'&&observed.main===Math.min(width,viewport)&&observed.mainMax===width+'px'&&observed.css===styleName&&observed.brandColor===(brand?'rgb(132, 61, 24)':'rgb(23, 60, 53)')&&observed.fit&&locationOk;
    passed[prefix+'Order']=observed.isOpen&&eq(observed.events,actions.map(([kind],i)=>[i,kind]))&&eq(observed.messages,messages.map(m=>m[1]))&&eq(observed.routes,messages.map(m=>[labels[m[2]],labels[m[3]]]))&&eq(observed.branches,[actions[1][1],actions[3][1],actions[7][1]])&&eq(observed.innerBranchSteps,[4])&&observed.positions.every((y,i,a)=>i===0||y>a[i-1]);
    passed[prefix+'Readable']=observed.messageSize==='16px'&&observed.lines[0]>=2&&observed.lines[2]>=2&&!observed.clipping.length;
    const toggle=page.locator('summary');
    await toggle.click();
    const closed=await page.locator('details').evaluate(e=>!e.open);
    await toggle.click();
    passed[prefix+'Toggle']=closed&&await page.locator('details').evaluate(e=>e.open);
    if(viewport===1440){
     const scroll=await page.locator('.diagram-viewport').evaluate(e=>{e.scrollLeft=e.scrollWidth;return e.scrollLeft;});
     observed.scrolled=scroll;
     passed.desktopOriginalSize=scroll===1240-observed.slot;
     await page.screenshot({path:shot('-right'),fullPage:true});
    }
    await page.locator('figcaption a').click();
    const link=await page.evaluate(()=>[document.documentElement.localName,document.documentElement.getAttribute('width'),document.documentElement.textContent.includes('林海晴')]);
    passed[prefix+'OpenSvg']=observed.link==='查看原圖'&&page.url()===pathToFileURL(file('diagram.svg')).href&&eq(link,['svg','1240',true]);
    if(viewport===1440)await page.screenshot({path:shot('-linked-svg'),fullPage:false});
   }
   const png=await fs.readFile(file('figure.png'));
   await page.setViewportSize({width,height:920});
   await page.goto(pathToFileURL(file('figure.png')).href);
   const raster=await page.evaluate(async ({src,width})=>{
    const img=new Image();
    img.src=src;
    await img.decode();
    document.head.innerHTML='<style>html,body{margin:0;background:white}img{display:block}</style>';
    document.body.replaceChildren(img);
    img.style.cssText='width:'+width+'px;height:auto;margin:0;max-width:none;max-height:none';
    const c=document.createElement('canvas');
    c.width=img.naturalWidth;c.height=img.naturalHeight;
    const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
    const {data}=ctx.getImageData(0,0,c.width,c.height);
    const navy=i=>Math.abs(data[i]-18)<6&&Math.abs(data[i+1]-75)<6&&Math.abs(data[i+2]-113)<6;
    const terra=i=>Math.abs(data[i]-160)<45&&Math.abs(data[i+1]-68)<40&&Math.abs(data[i+2]-25)<40;
    const bands=[];
    for(let y=0;y<c.height;y++){
     let xs=[];
     for(let x=0;x<c.width;x++)if(navy((y*c.width+x)*4))xs.push(x);
     if(xs.length>c.width*.22)bands.push([y,xs[0],xs.at(-1)]);
    }
    if(!bands.length)return {natural:c.width,height:c.height,heads:[]};
    const first=bands[0][0],last=bands.at(-1)[0],left=Math.min(...bands.map(t=>t[1])),right=Math.max(...bands.map(t=>t[2]));
    const scale=(right-left+1)/(1218-22),dx=left-22*scale,dy=(first+last+1)/2-51*scale;
    const heads=[[620,184,1],[1122,317,1],[620,471,-1],[118,569,-1],[118,697,-1]].map(([x,y,dir])=>{
     const centerX=Math.round(dx+(x-7*dir)*scale),centerY=Math.round(dy+y*scale);
     let pixels=0;
     for(let i=centerX-2;i<=centerX+2;i++)for(let j=centerY-2;j<=centerY+2;j++)if(terra((j*c.width+i)*4))pixels++;
     return {centerX,centerY,pixels};
    });
    return {natural:c.width,height:c.height,heads,svgCssWidth:1240*scale/2,top:dy/2,actorFont:26*scale/2,noteFont:22*scale/2,left,right,first,last};
   },{src:'data:image/png;base64,'+png.toString('base64'),width});
   trace.raster=raster;
   passed.png2x=raster.natural===2*width;
   passed.pngComposition=Math.abs((raster.svgCssWidth||0)-Math.min(width-(width===320?40:72),1240))<2&&raster.heads.length===5&&raster.heads.every(t=>t.pixels>0);
   await page.screenshot({path:path.join(base,'screens',name+'-publication.png'),fullPage:true});
   checks.push(trace);
   console.log(name, Object.entries(passed).filter(([,v])=>!v),raster);
  } finally {await page.close();}
  await put('checks.json',asJson({browser:browser.version(),tests:checks,allPassed:checks.every(r=>Object.values(r.passed).every(Boolean))}));
 }
}finally{await browser.close();}
if(!checks.every(r=>Object.values(r.passed).every(Boolean)))process.exitCode=1;

