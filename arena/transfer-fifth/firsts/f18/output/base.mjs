import { chromium } from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
export const run=async test=>{
 const server=http.createServer((req,res)=>{
 const file=path.join('app/dist/editor',decodeURI(req.url.split('?')[0]));
 if(!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
 res.setHeader("Content-Type",({js:"text/javascript",mjs:"text/javascript",svg:"image/svg+xml",html:"text/html",css:"text/css",json:"application/json"})[file.split('.').pop()]||"application/octet-stream")
 fs.createReadStream(file).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 try{await test(async(width=1270,height=780)=>{
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<750,hasTouch:width<750})
 const p=await ctx.newPage()
 p.setDefaultTimeout(3200)
 p.on("console",msg=>msg.type()==="error"&&console.log("error",msg.text().slice(0,160)))
 p.on('pageerror',e=>console.log("Page error",e.stack))
 p.on('dialog',d=>d.accept())
 await p.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker})
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html')
 await p.waitForSelector('#palette')
 await p.waitForTimeout(400)
 return p
 })}finally{await browser.close();server.close()}
}
export const snap=(p,n)=>p.screenshot({path:'output/'+n+'.png'})
export const act=async(p,sel)=>p.viewportSize().width<750?p.locator(sel).first().tap():p.locator(sel).first().click()
export const load=async(p,file='input/samples/harbor.svg')=>{
 if(await p.getByRole("button",{name:"OK",exact:true}).count()) await act(p,'button:has-text("OK"):visible')
 await act(p,'#main_button')
 let chooser=p.waitForEvent('filechooser')
 await act(p,'#tool_open')
 await (await chooser).setFiles(file)
 await p.waitForSelector('#mainsail')
 await p.waitForTimeout(300)
}
export const sail=async(p,id="mainsail",shift=false)=>{
 let pos=await p.locator('#'+id).evaluate(el=>{let m=el.getScreenCTM(),xy=el.id==='mainsail'?[73,74]:[117,75];let v=new DOMPoint(...xy).matrixTransform(m);return [v.x,v.y]})
 console.log(id,pos)
 if(shift)await p.keyboard.down('Shift')
 await (p.viewportSize().width<750?p.touchscreen.tap(...pos):p.mouse.click(...pos))
 if(shift)await p.keyboard.up('Shift')
}
