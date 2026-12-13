const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{isDeepStrictEqual:eq}=require('util')
const ids=['V25','V29','V17','V28'],sizes=require('../../review.json').viewports,input=path.resolve('../../judging-input.json'),doc=JSON.parse(fs.readFileSync(input,'utf8'))
const run=async fn=>{const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']})
try{await Promise.all((process.env.SIZES||'0').split(',').map(Number).map(async size=>{for(let id of process.env.IDS?.split(',')||ids){
 let [width,height]=sizes[size], mobile=!!size,ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true}),p=await ctx.newPage(),base=id+'/'+width+'x'+height
 fs.mkdirSync(id,{recursive:true})
 p.setDefaultTimeout(2600)
 let wait=(ms=250)=>p.waitForTimeout(ms),shot=async name=>{await p.evaluate(()=>document.fonts.ready);await wait(350);await p.screenshot({path:base+'-'+name+'.png'})},text=()=>p.locator('body').innerText(),a11y=()=>p.locator('body').ariaSnapshot(),b=name=>p.getByRole('button',{name,exact:typeof name==='string'}),t=x=>p.getByText(x,{exact:true}),key=x=>p.keyboard.press(x),doIt=async l=>{if(mobile)await l.tap();else{await l.focus();await key('Enter')}await wait(70)},upload=async(l,file=input)=>{let [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:2300}),doIt(l)]);await chooser.setFiles(path.resolve(file));await wait(200)}
 try{await p.goto(pathToFileURL(path.resolve('../../'+id+'/index.html')).href);await wait(165);console.log(base)
 await fn({p,id,width,height,size,mobile,wait,shot,text,a11y,b,t,key,doIt,upload,base,ctx})}catch(e){console.log(base,e.message.slice(0,750),e.stack.split('\n').filter(x=>x.includes('.cjs')).join('\n').slice(0,250));await shot('error-'+Date.now())}finally{await ctx.close()}
}}))}finally{await browser.close()}}
module.exports={run,fs,path,input,doc,eq}

