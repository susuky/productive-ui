const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{const b=await chromium.launch({headless:true,args:['--disable-gpu']})
try {
 const p=await b.newPage({javaScriptEnabled:false,viewport:{width:320,height:480}})
 await p.goto(process.env.ENTRY)
 console.log('Without JS:',await p.locator('body').innerText())
}finally{await b.close()}})()
