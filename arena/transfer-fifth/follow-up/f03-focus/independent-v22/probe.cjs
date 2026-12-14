const {launch, openEditorPage, selection, snapshot} = require('../replay-support/editor.cjs')
const fs=require('node:fs'), path=require('node:path'), http=require('node:http')
const srv = http.createServer((req,res)=>{
 const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1)), file=path.resolve(root,rel)
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 const ext=path.extname(file)
 res.setHeader('content-type',({'.svg':'image/svg+xml','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.png':'image/png','.woff':'font/woff','.woff2':'font/woff2'})[ext]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
let root=path.resolve('../reviewed-v22/site'), port
const listen=()=>new Promise(resolve=>srv.listen(0,'127.0.0.1',()=>{port=srv.address().port;resolve()}))
let browser,ctx,p,cdp,mob,width,height,errors=[],original=false
const calm=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const q=s=>p.locator(s).first(), key=k=>p.keyboard.press(k), type=t=>p.keyboard.type(t)
async function act(s,o={}){let l=typeof s==='string'?q(s):s;await(mob?l.tap(o):l.click(o))}
async function boot(w=1440,orig=false){
 if(browser)await browser.close(); if(!port)await listen()
 original=orig;root=path.resolve(orig?'../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor':'../reviewed-v22/site')
 width=w;height=({1440:900,390:640,320:480})[w];mob=w<600
 browser=await launch()
 ctx=await browser.newContext({viewport:{width,height},isMobile:mob,hasTouch:mob,deviceScaleFactor:1,acceptDownloads:true,locale:'en-US',permissions:['clipboard-read','clipboard-write']})
 ctx.setDefaultTimeout(2500)
 await page()
}
async function page(){
 p=await ctx.newPage();cdp=await ctx.newCDPSession(p)
 p.on('console',m=>{if(m.type()==='error')errors.push([width,m.text()])});p.on('pageerror',e=>errors.push([width,e.message]))
 await p.goto('http://127.0.0.1:'+port+'/index.html');await p.waitForFunction(()=>window.svgEditor?.isReady,null,{timeout:12000});await calm()
 if(await q('#storage_ok').isVisible()){await act('#storage_ok');await calm()}
}
async function choose(s,file){let [ch]=await Promise.all([p.waitForEvent('filechooser'),act(s)]);await ch.setFiles(file?path.resolve(file):[]);await calm()}
async function open(file='tidal.svg',id='barge'){await act('#main_button');await choose('#tool_open',file);if(id)await q('#svgcontent #'+id).waitFor({state:'attached'});await calm()}
const show=async (basename='probe')=>p.screenshot({path:basename+'.png'})
const out=(...args)=>console.log(...args)
const read=s=>q(s).evaluate(e=>e.outerHTML)
const inspect=async(s='input,button,select,[role=button],[tabindex],se-spin-input')=>p.locator(s).evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.tagName,e.id||e.className||e.title||e.textContent.slice(0,22),e.value].join(' ')))
const state=async()=>{let a=await snapshot(p);return [a.viewport,a.workarea,a.selected,a.history,await p.evaluate(()=>{let e=document.activeElement;while(e.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return[e.tagName,e.id,e.value,e.selectionStart,e.selectionEnd,e.selectionDirection]})]}
const shape=async(id,opts={})=>{await act('#svgcontent #'+id,opts);await calm()}
async function stop(){if(browser)await browser.close();srv.close()}
const readline=require('node:readline')
const lines=readline.createInterface({input:process.stdin,terminal:false})
;(async()=>{for await(const line of lines){if(line.trim()==='quit')break;try{await eval('(async()=>{'+line+'})()')}catch(e){console.log(e.message.slice(0,650))}console.log('>>>')}await stop()})()
