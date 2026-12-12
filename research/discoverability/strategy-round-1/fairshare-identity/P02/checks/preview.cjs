const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const {spawn}=require('node:child_process')
module.exports=async run=>{
  const http=spawn('python3',['-u','-m','http.server','0','--bind','127.0.0.1','--directory','site'],{stdio:['ignore','pipe','ignore']})
  let browser
  try{
    const port = await new Promise(resolve=>http.stdout.once('data',d=>resolve(d.toString().match(/port (\d+)/)[1])))
    browser=await chromium.launch({headless:true,args:['--disable-gpu']})
    await run(browser,'http://127.0.0.1:'+port+'/productive-ui/apps/fairshare/')
  }finally{if(browser)await browser.close();http.kill()}
}
