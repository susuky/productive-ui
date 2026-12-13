import {chromium} from 'playwright'
import http from 'node:http'
import fs from 'node:fs/promises'
const types = {'html':'text/html','js':'text/javascript','css':'text/css','svg':'image/svg+xml','png':'image/png','json':'application/json','mjs':'text/javascript'}
export async function run(test,widths=[1280,320,390]){
const server=http.createServer(async(req,res)=>{
const url=new URL(req.url,'http://localhost').pathname
try{const data=await fs.readFile('app/dist/editor'+url);res.setHeader('Content-Type',types[url.split('.').pop()]||'application/octet-stream');res.end(data)}
catch{res.writeHead(404);res.end()}})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
try{
for(const width of widths){
const mobile=width<700; const height=width===320?480:mobile?640:800
const ctx=await browser.newContext({baseURL:'http://127.0.0.1:'+server.address().port,viewport:{width,height},hasTouch:mobile,isMobile:mobile,acceptDownloads:true})
const p=await ctx.newPage()
p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.log('pageerror',e.message))
p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,110))})
await ctx.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker;delete window.showDirectoryPicker})
const shot=async name=>p.screenshot({path:'output/'+name+width+'.png',animations:'disabled'})
const tap=async (target,opt={})=>{let l=typeof target==='string'?p.locator(target):target;return mobile?l.tap(opt):l.click(opt)}
const ready=async()=>{await p.goto('/index.html');await p.locator('#tool_open').waitFor({state:'attached'});await p.waitForTimeout(160);if(await p.locator('#storage_ok').isVisible())await tap('#storage_ok')}
const open=async (path='input/samples/harbor.svg')=>{await tap('#main_button'); const choose=p.waitForEvent('filechooser');await tap('#tool_open');await (await choose).setFiles(path);await p.waitForSelector('#mainsail');await p.waitForTimeout(150)}
const point=async (x,y,shift=false)=>{const pos=await p.evaluate(([x,y])=>{const t=new DOMPoint(x,y).matrixTransform(document.getElementById('svgcontent').getScreenCTM());return [Math.round(t.x),Math.round(t.y)]},[x,y]); if(shift)await p.keyboard.down('Shift');if(mobile)await p.touchscreen.tap(...pos);else await p.mouse.click(...pos);if(shift)await p.keyboard.up('Shift')}
const state=async()=>p.evaluate(()=>{const c=svgEditor.svgCanvas;return {selected:c.getSelectedElements().filter(Boolean).map(e=>e.id),fills:['mainsail','jib','sun'].map(id=>document.getElementById(id)?.getAttribute('fill')),undo:c.undoMgr.getUndoStackSize(),redo:c.undoMgr.getRedoStackSize(),bounds:['workarea','mainsail','palette','tool_undo','tool_redo'].map(id=>{const r=document.getElementById(id)?.getBoundingClientRect();return r&&[id,r.x,r.y,r.width,r.height]})}})
console.log('width',width)
try{await ready(); await test({p,width,ctx,shot,tap,ready,open,point,state,mobile})}catch(e){console.log('failed:',e.stack);await shot('failure'+Date.now());process.exitCode=1}finally{await ctx.close()}
}
}finally{await browser.close();server.close()}
}
