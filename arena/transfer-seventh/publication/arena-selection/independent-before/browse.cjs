const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const base=path.resolve(process.env.DOCS||'docs'), dest=path.resolve(process.env.OUT||path.join(__dirname, 'inspect'))
fs.mkdirSync(dest)
const root='http://arena.test', boot=(page,p='')=>page.goto(root+'/arena/index.html'+p)
const saved=(name,value)=>fs.writeFileSync(path.join(dest,name+'.json'),JSON.stringify(value,null,2),{flag:'wx'})
const snap=(page,name)=>page.screenshot({path:path.join(dest,name+'.png')})
async function setup(browser,width=1440,height=900){
 const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,locale:'en-US'})
 context.setDefaultTimeout(2500)
 const errors=[]
 await context.route('**/*',async r=>{let u=new URL(r.request().url()), f=path.resolve(base,'.'+decodeURIComponent(u.pathname));if(u.origin!==root||!f.startsWith(base+'/')||!fs.existsSync(f))return r.abort(); if(fs.statSync(f).isDirectory())f+='/index.html';await r.fulfill({path:f})})
 const page=await context.newPage(), click=sel=>width<600?page.locator(sel).first().tap():page.locator(sel).first().click()
 page.on('pageerror',e=>errors.push(String(e)))
 const observe=()=>page.evaluate(()=>[innerWidth,innerHeight,location.href,...Array.from(document.querySelectorAll('select,button,input,a,summary,iframe,code')).filter(el=>el.getClientRects().length).map(e=>[e.tagName+'#'+e.id,e.getAttribute('class'),(e.tagName==='SELECT'?Array.from(e.options,o=>[o.value,o.textContent]):(e.innerText||'').trim()).slice(0,350),e.value||e.getAttribute('href')||e.src||e.ariaLabel])])
 return {context,page,click,observe,errors}
}
async function inspect(browser){
 let {page,observe,click}=await setup(browser)
 await boot(page);await page.waitForLoadState('networkidle');await snap(page,'first')
 saved('start',await observe());console.log((await page.locator('body').innerText()).slice(0,1500))
 console.log(JSON.stringify((await observe()).slice(0,23)).slice(0,2600))
}
async function main(fn){let browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--disable-gpu']});try{await fn(browser)}finally{await browser.close()}}
module.exports={setup,main,boot,snap,saved,dest,root}
if(require.main===module)main(inspect)
