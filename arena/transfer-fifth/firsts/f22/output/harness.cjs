const fs=require('node:fs')
const server=require('node:http').createServer((req,res)=>{
 const file=req.url.replace('/factory/','')||'index.html'
 const type={html:'text/html',css:'text/css',js:'text/javascript'}[file.split('.').at(-1)]
 if (!/^([a-z]+)\.(html|css|js)$/.test(file)||!fs.existsSync('site/'+file)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'content-type':type+'; charset=utf-8'})
 res.end(fs.readFileSync('site/'+file))
})
module.exports=async fn=>{
 const browser=await require('./launch.cjs')()
 try{
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
   const root='http://127.0.0.1:'+server.address().port+'/factory/'
   const errors=[]
   const client=async(width=1280,height=840,cb)=>{
     const ctx=await browser.newContext({viewport:{width,height},isMobile:width<=500,hasTouch:width<=500})
     const p=await ctx.newPage()
     p.setDefaultTimeout(3100)
     p.on('pageerror',e=>{console.log(e);errors.push(String(e))})
     if(cb) await cb(p)
     await p.goto(root)
     return p
   }
   await fn(client,root,errors)
 }finally{await browser.close();server.close()}
}
