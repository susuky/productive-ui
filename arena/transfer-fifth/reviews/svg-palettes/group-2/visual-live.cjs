const { chromium }=require('playwright'), fs=require('fs'),p=require('path'),http=require('http')
const root=p.resolve(__dirname,'../..'),save=p.resolve(__dirname,process.argv[2]||'visual-replay')
fs.mkdirSync(save,{recursive:true})
const serve=http.createServer((req,res)=>{
 const file=p.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]))
 const mime={'.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.json':'application/json','.css':'text/css','.png':'image/png'}
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end()
 res.setHeader('Content-Type',mime[p.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
serve.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||p.join(require('os').homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),args:['--disable-gpu']})
 try{
 for(const alias of ['Z02','Z04','Z36','Z30'])for(const [width,height]of [[1440,900],[390,640],[320,480]]){
 const mobile=width<500
 const c=await b.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'en-US'}),pg=await c.newPage()
 const step=async l=>mobile?l.tap():l.click()
 pg.setDefaultTimeout(1400)
 await pg.goto('http://127.0.0.1:'+serve.address().port+'/'+alias+'/index.html',{waitUntil:'networkidle'})
 const id=alias+'-'+width
 const screen=tag=>pg.screenshot({path:p.join(save,id+'-'+tag+'.png')})
 await screen('first')
 try {
 const consent=pg.getByRole('button',{name:/^(OK|Accept|Agree)$/i}).first()
 if(await consent.isVisible())await step(consent)
 const button=pg.getByText(/^Palettes$/i).filter({visible:true}).first()
 await step(button)
 await pg.waitForTimeout(150)
 await screen('palette')
 const rows=await pg.locator('input,select,button,[role="button"],[role="dialog"],[role="status"]').evaluateAll(ns=>ns.flatMap(n=>{const {x,y,width:w,height:h}=n.getBoundingClientRect(),k=getComputedStyle(n);if(!w||!h||k.visibility==='hidden'||!(/palette|color|swatch|new|import|export|edit/.test([n.id,n.className,n.title,n.ariaLabel,n.innerText].join(' ').toLowerCase())))return [];return [[n.localName,n.id,n.className,n.ariaLabel,n.innerText?.slice(0,60),k.fontSize,[x,y,w,h].map(Math.round)]]}))
 fs.writeFileSync(p.join(save,id+'.json'),JSON.stringify(rows,null,2))
 console.log(id,JSON.stringify(rows.filter(x=>/Palette|New/.test(x[4])).slice(-3)))
 }catch(e){console.log(id,e.message.slice(0,500))}
 await c.close()
 }
 }finally{await b.close();serve.close()}
})
