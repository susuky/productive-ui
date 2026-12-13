const fs=require('node:fs'), path=require('node:path'), http=require('node:http'), pw=require('playwright')
const root=path.resolve(__dirname,'../..'), out=path.join(__dirname,process.env.RUN||'.')
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'))
const {entries}=read('comparison.json').groups.find(g=>g.group===2)
const sizes=read('review.json').viewports
const inputs=['chicken-rice','egg-rice','tofu-soup','mushroom-omelet'].map(a=>path.join(root,'original/samples/'+a+'.json')).concat(path.join(root,'lime-egg.json'))
const titles=inputs.map(p=>JSON.parse(fs.readFileSync(p,'utf8')).title)
const write=(name,x)=>{const p=path.join(out,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof x==='string'?x:JSON.stringify(x,null,2)+'\n')}
const types={'.html':'text/html','.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'}
async function session(cb){
 const server=http.createServer((req,res)=>{
  let p=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]))
  if(!entries.some(({alias})=>p.startsWith(path.join(root,alias)+'/'))||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end()}
  res.setHeader('Content-Type',(types[path.extname(p)]||'application/octet-stream')+'; charset=utf-8')
  fs.createReadStream(p).pipe(res)
 })
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
 const origin='http://127.0.0.1:'+server.address().port
 let browser
 try{
 browser=await pw.chromium.launch({executablePath:process.env.CHROME||pw.chromium.executablePath(),headless:true,args:['--disable-gpu','--no-sandbox']})
 const fresh=async (alias,[width,height]=sizes[0])=>{
  const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,locale:'zh-TW',acceptDownloads:true,deviceScaleFactor:1})
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
  const page=await context.newPage()
  page.setDefaultTimeout(2300)
  page.on('dialog',d=>d.accept())
  await page.goto(origin+'/'+entries.find(e=>e.alias===alias).entry)
  await settle(page)
  return page
 }
 await cb(fresh)
 } finally {if(browser)await browser.close();server.closeAllConnections();server.close()}
}
const settle=async p=>{await p.evaluate(()=>document.fonts.ready.then(()=>true));await p.waitForTimeout(250)}
const aria=p=>p.locator('body').ariaSnapshot()
const shot=async(p,name)=>{await settle(p);await p.screenshot({path:path.join(out,name+'.png')});write(name+'.txt',await aria(p))}
module.exports={fs,path,root,out,read,entries,sizes,inputs,titles,write,session,settle,aria,shot}
