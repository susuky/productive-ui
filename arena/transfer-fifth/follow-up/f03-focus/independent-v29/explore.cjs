const {screens,editor}=require('../replay-support/editor.cjs'),{chromium}=require('playwright'),path=require('path'),fs=require('fs')
const local=path.resolve(__dirname,'../reviewed-v29/site'), dest=path.resolve(__dirname,'inspect')
fs.mkdirSync(dest)
;(async()=>{let browser=await chromium.launch({executablePath:chromium.executablePath(),args:['--disable-gpu']});try{
for(const size of screens){let {page,act,settle}=await editor(browser,local,size)
await page.screenshot({path:path.join(dest,size[0]+'.png')})
let inspect=()=>page.evaluate(()=>[innerWidth,innerHeight,...Array.from(document.querySelectorAll('button,select,input, [id^=tool_], [id*=alett], [id*=swatch], [id*=laye]')).filter(el=>el.getClientRects().length).map(e=>[e.tagName+'#'+e.id,(e.getAttribute('class')||'').slice(0,55),e.title||e.getAttribute('title')||e.ariaLabel||e.value||e.textContent.trim().slice(0,55)])])
fs.writeFileSync(path.join(dest,size[0]+'.json'),JSON.stringify(await inspect(),null,2))
if(size[0]===390)console.log((await inspect()).map(o=>o[0]).join(' '))
await page.context().close()
}
}finally{await browser.close()}})()
