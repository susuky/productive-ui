const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {chromium}=require('playwright')
const dir=__dirname,root=path.resolve(dir,'../..'),read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))
const entries=read(path.join(root,'comparison.json')).groups.find(g=>g.group===3).entries
const sizes=read(path.join(root,'review.json')).viewports
const recipes=['chicken-rice','egg-rice','tofu-soup','mushroom-omelet','lime-egg'].map((name,n)=>path.join(root,n===4?'':'original/samples',name+'.json'))
const titles=recipes.map(f=>read(f).title)
function file(name){const f=path.join(dir,name);fs.mkdirSync(path.dirname(f),{recursive:true});return f}
function write(name,data){fs.writeFileSync(file(name),typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')}
async function run(action){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+decodeURIComponent(url.pathname))
  if(!entries.some(({alias})=>f.startsWith(path.join(root,alias)+path.sep))||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'})[path.extname(f)]||'application/octet-stream')
  fs.createReadStream(f).pipe(res)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--disable-gpu']})
  async function open(alias,[width,height]){
   const mobile=width<800,url='http://127.0.0.1:'+server.address().port+'/'+entries.find(x=>x.alias===alias).entry
   const context=await browser.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile,locale:'zh-TW',acceptDownloads:true,deviceScaleFactor:1})
   const page=await context.newPage()
   page.setDefaultTimeout(2400)
   const wait=async(ms=240)=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(ms)}
   async function visit(){await page.goto(url,{waitUntil:'load'});await wait()}
   await visit()
   const key=width+'x'+height,stem=alias+'-'+key
   const role=(kind,name)=>page.getByRole(kind,{name,exact:typeof name==='string'})
   const button=name=>role('button',name)
   const shot=async(name,ms=320)=>{await wait(ms);await page.screenshot({path:file(name+'.png')})}
   const snapshot=async()=>page.locator('body').ariaSnapshot()
   const press=async(target,keyboard='Enter')=>{const loc=typeof target==='string'||target instanceof RegExp?button(target):target; if(mobile)await loc.tap();else await loc.press(keyboard);await page.waitForTimeout(100)}
   const choose=async(target,files)=>{const [chooser]=await Promise.all([page.waitForEvent('filechooser'),press(target)]);await chooser.setFiles(files);await wait()}
   const text=()=>page.locator('body').innerText()
   return {page,context,alias,key,stem,mobile,wait,visit,role,button,shot,snapshot,press,choose,text}
  }
  await action(open)
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
}
module.exports={file,read,write,root,dir,recipes,titles,sizes,entries,run}
