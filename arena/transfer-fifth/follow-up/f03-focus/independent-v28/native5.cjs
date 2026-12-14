const {chromium}=require('playwright'),{state,site}=require('./lab.cjs'),path=require('path'),fs=require('fs'),{execFileSync}=require('child_process')
const x=(...args)=>execFileSync('xdotool',args,{encoding:'utf8',timeout:1600}).trim(),delay=ms=>new Promise(r=>setTimeout(r,ms)),windows=()=>x('search','--onlyvisible','--name','.*','getwindowname','%@').split('\n')
async function native(w,h){
let folder='secure5-'+w;fs.mkdirSync(folder,{recursive:true});let prefix=path.resolve(folder),logs=[],notes=[],errors=[],events=[],infile=prefix+'/Island.svg',outfile=prefix+'/Atlas.svg'
fs.copyFileSync('Wren.svg',infile)
const b=await chromium.launch({headless:false,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'}),ctx=await b.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,acceptDownloads:true})
try{await ctx.route('**/*',async r=>{let u=new URL(r.request().url()),file=path.resolve(site,'.'+decodeURIComponent(u.pathname));if(u.origin!=='http://localhost'||!file.startsWith(site+'/')||!fs.existsSync(file))return r.abort();return r.fulfill({path:file})})
let p=await ctx.newPage();p.setDefaultTimeout(3600);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.text().startsWith('NAT '))events.push(JSON.parse(m.text().slice(4)));if(m.type()==='error')errors.push(m.text())});p.on('download',d=>{notes.push(['download',d.suggestedFilename()]);return d.saveAs(prefix+'/download-'+Date.now()+'.svg')})
await p.goto('http://localhost/index.html');let act=s=>w<600?p.locator(s).tap():p.locator(s).click()
await p.waitForFunction(()=>window.svgEditor?.isReady);if(await p.locator('#storage_ok').isVisible())await act('#storage_ok')
await p.evaluate(()=>['input','keydown','click','touchstart','change'].forEach(type=>document.addEventListener(type,e=>console.debug('NAT '+JSON.stringify([performance.now(),e.isTrusted,type,e.target.id,e.key,e.detail])),{capture:true,passive:true})))
let log=async label=>logs.push({label,...await state(p)});notes.push(await p.evaluate(()=>[isSecureContext,typeof showOpenFilePicker,typeof showSaveFilePicker,innerWidth,innerHeight]),windows())
async function picker(kind,file){let title;for(let j=0;j<48;j++){let list=windows();if(j===12)notes.push(['window',list]);title=list.find(t=>/^(?:Open|Save|Warning|Select a file)/i.test(t));if(title)break;await delay(60)}
if(!title){notes.push(['no dialog',kind,windows()]);return false}
notes.push([kind,title,file]);let wid=x('search','--onlyvisible','--name','^'+title+'$').split('\n').pop();x('windowfocus','--sync',wid);await delay(140);if(!file){x('key','Escape');return true}
if(kind==='open')x('key','ctrl+l');await delay(90);x('key','ctrl+a');x('type','--delay','4',file);await delay(170);try{execFileSync('import',['-window',wid,prefix+'/'+kind+'.png'])}catch{}x('key','Return');return true}
await act('#main_button');await act('#tool_open');await picker('open',infile);await p.locator('#svgcontent #cedar').waitFor();await log('opened')
await act('#main_button');await act('#tool_save_as');await picker('save',outfile)
for(let i=0;i<75&&!(fs.existsSync(outfile)&&fs.statSync(outfile).size);i++)await delay(30)
await p.keyboard.press('Control+z');await log('undo as');await p.keyboard.press('Control+Shift+z');await log('redo as')
await act('#svgcontent #fern');await p.keyboard.press('ArrowRight');await log('move')
await act('#main_button');await act('#tool_save')
for(let i=0;i<60&&!(fs.existsSync(outfile)&&fs.readFileSync(outfile,'utf8').includes('x="84"'));i++)await delay(35)
notes.push(['saved native',fs.existsSync(outfile)&&fs.readFileSync(outfile,'utf8').includes('x="84"'),windows()]);await p.keyboard.press('Control+z');await log('undo saved');await p.keyboard.press('Control+y');await log('redo saved')
await act('#main_button');await act('#tool_open');await picker('open',null);await log('cancel');await p.screenshot({path:prefix+'/cancel.png'})
}catch(e){errors.push(e.message,windows())}finally{await ctx.close();await b.close();fs.writeFileSync(prefix+'/native.json',JSON.stringify({notes,logs,events,errors},null,1));console.log(w,JSON.stringify(notes).slice(0,600),errors.slice(-2),logs.map(z=>[z.label,z.name,z.history[0]]))}}
;(async()=>{for(let [w,h]of [[1440,900],[390,640],[320,480]])if(!process.env.W||+process.env.W===w)await native(w,h)})()
