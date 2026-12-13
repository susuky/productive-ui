const {chromium}=require('playwright')
const fs=require('node:fs'), path=require('node:path')
const server=require('node:http').createServer((req,res)=>{
  const name=decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname.replace(/^\/review\/graph\//,''))
  const file=path.join('site',name || 'index.html')
  if(!fs.existsSync(file)|| !fs.statSync(file).isFile()){res.writeHead(404).end();return}
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css'})[path.extname(file)]||'text/plain')
  res.end(fs.readFileSync(file))
})
const dot=fs.readFileSync('input/exhibit.dot','utf8')
server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']})
  const url='http://127.0.0.1:'+server.address().port+'/review/graph/'
  async function open(width,height,suffix='',touch=false){
    const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,acceptDownloads:true})
    p.on('pageerror',err=>console.log('Page error:',err.stack))
    p.setDefaultTimeout(4000)
    await p.goto(url+suffix)
    return p
  }
  if(process.argv[2]==='baseline'){
    for(const [w,h] of [[1440,900],[390,844]]){
      const p=await open(w,h,'#'+encodeURIComponent(dot),w<400)
      await p.waitForSelector('#review svg .node')
      await p.waitForTimeout(250)
      await p.screenshot({path:'output/baseline-'+w+'.png'})
      if(w>400) console.log(await p.evaluate(async()=>{
        const v=await Viz.instance()
        const data=v.render(GraphvizOnline.editor.getValue(), {engine:'dot',format:'json0'})
        return [data.status,data.output?.slice(0,4000),Array.from(document.querySelectorAll('.node'),e=>e.outerHTML).slice(0,1)]
      }))
    }
  }else await require('./'+process.argv[2]+'.cjs')({browser,url,open,dot,fs})
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close()}
})
