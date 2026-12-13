const { chromium } = require('node:module').createRequire(process.cwd() + '/app/package.json')('playwright')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
module.exports = async test => {
 const server=spawn("python3",["-u","-m","http.server","0","--bind","127.0.0.1","--directory","app/dist/editor"],{stdio:["ignore","pipe","ignore"]})
 const [msg]=await once(server.stdout,"data")
 const url="http://127.0.0.1:"+String(msg).match(/port (\d+)/)[1]+"/index.html"
 let b;
 try{
 b=await chromium.launch({headless:true, executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 await test(b,url)
 } finally {
 await b?.close(); server.kill()
 }
}
