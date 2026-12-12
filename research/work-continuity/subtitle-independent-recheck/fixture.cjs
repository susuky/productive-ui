const {chromium}=require('playwright'), {spawn}=require('node:child_process'), fs=require('node:fs'), path=require('node:path')
const sleep=ms=>new Promise(y=>setTimeout(y,ms))
const repo=process.cwd(), doc=path.resolve('docs'), app=path.join(doc,'apps/subtitle-studio'), media=path.join(app,'sundown.webm'), legacy=path.resolve(__dirname,'../inputs/legacy-caption.json')
async function session(work) {
  const proc=spawn('python3',['-u','-m','http.server','0','--bind','127.0.0.1','--directory',doc],{stdio:['ignore','pipe','ignore']})
  let browser
  try {
    const port=await new Promise((resolve,reject)=>{proc.stdout.once('data',d=>resolve(String(d).match(/port (\d+)/)[1]));proc.on('error',reject)})
    const url='http://127.0.0.1:'+port+'/apps/subtitle-studio/'
    browser=await chromium.launch({headless:true, ...(process.env.CHROME ? {executablePath: process.env.CHROME} : {})})
    await work({browser,url})
  }finally {if(browser) await browser.close(); proc.kill()}
}
module.exports={chromium, sleep,session,doc,app,media,legacy,fs,path}
