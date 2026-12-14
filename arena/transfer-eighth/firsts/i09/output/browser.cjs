const { chromium } = require('playwright')
const {createServer} = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname,'..')
const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.wasm':'application/wasm', '.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'}
module.exports = async function run(callback) {
 const server = createServer((req,res)=>{
    const local = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
    const file = path.resolve(root, local.replace(/^\/nested\//,'')+(local.endsWith('/')?'index.html':''))
    if (!file.startsWith(root+'/')) return res.writeHead(404).end()
    fs.readFile(file,(err,data)=>err ? res.writeHead(404).end() : res.writeHead(200,{'Content-Type': types[path.extname(file)]||'application/octet-stream'}).end(data))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin = 'http://127.0.0.1:'+server.address().port
 const base = origin+'/nested/'
 let browser
 try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu']})
    async function page(width=1440) {
        const height = {1440:900,390:640,320:480}[width]
        const context=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1,locale:'en-US'})
        const p=await context.newPage()
        p.setDefaultTimeout(3500)
        const errors=[]
        await p.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():(errors.push('External '+route.request().url()),route.abort()))
        p.on('pageerror',err=>errors.push(String(err)))
        p.check=async function(step){
            const size=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints])
            console.log(step, size, (await p.locator('#status').innerText()).slice(0,100),errors)
            assert.deepEqual(size.slice(0,4),[width,height,width,1])
            assert.equal(errors.length,0)
        }
        p.shot = async file => p.screenshot({path:path.join(__dirname,file+'.png')})
        return p
    }
    await callback({page,base,root,assert,fs,path})
 }finally{await browser?.close();server.close()}
}
