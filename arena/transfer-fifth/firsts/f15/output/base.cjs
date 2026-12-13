const {chromium}=require('../app/node_modules/playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {spawn}=require('node:child_process')
const server=spawn('python3',['-u','-m','http.server','0','--bind','127.0.0.1','--directory','app/dist/editor'],{stdio:['ignore','pipe','ignore']})
async function run(work,widths=[1280,390,320]){
 const port=await new Promise(res=>server.stdout.once('data',chunk=>res(String(chunk).match(/port (\d+) /)[1])))
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 try{
  for(const width of widths){
   const height=width===320?480:width===390?640:800
   const ctx=await browser.newContext({viewport:{width,height},isMobile:width<800,hasTouch:width<800,locale:'en-US'})
   const p=await ctx.newPage()
   p.on('console',msg=>{if(msg.type()==='error') console.log('console',msg.text().slice(0,150))})
   p.on('pageerror',err=>console.log('page error',err.message))
   p.setDefaultTimeout(3500)
   await p.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker;delete window.showDirectoryPicker;document.addEventListener('svgedit:ready',()=>{window.ready=true})})
   const load=async (reload=false)=>{if(reload) await p.reload();else await p.goto('http://127.0.0.1:'+port+'/index.html');await p.waitForFunction(()=>window.ready===true,null,{timeout:15000});await p.waitForTimeout(150);if(await p.locator('#storage_ok').isVisible()) await p.locator('#storage_ok').click({force:true})}
   await load()
   const hit=async (s)=>{const l=typeof s==='string'?p.locator(s):s;return width<800?l.tap():l.click()}
   const shot=async name=>{await p.waitForTimeout(150);await p.screenshot({path:'output/'+name+width+'.png'})}
   const open=async (file='input/samples/harbor.svg')=>{await hit('#main_button');const fileSel=p.waitForEvent('filechooser');await hit('#tool_open');await (await fileSel).setFiles(file);await p.waitForSelector('#mainsail');await p.waitForTimeout(200)}
   const point=async(x,y,opts={})=>{const b=await p.locator('#svgcontent').boundingBox();return width<800?p.touchscreen.tap(b.x+x,b.y+y):p.mouse.click(b.x+x,b.y+y,opts)}
   await work({width,height,p,hit,load,open,shot,point,assert,fs})
   await ctx.close()
  }
 }finally{await browser.close()}
}
module.exports=(work,widths)=>run(work,widths).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.kill())
if(require.main===module)module.exports(async({width,p,open,shot,point})=>{await shot('start');await open();await shot('before');await point(78,74);await shot('selected');console.log(width,await p.evaluate(()=>['workarea','mainsail','tools_top','palette','tools_bottom','main_button','history_panel'].map(id=>{const {x,y,width,height}=document.getElementById(id).getBoundingClientRect();return [id,x,y,width,height]})))})
