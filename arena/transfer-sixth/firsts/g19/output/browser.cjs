const {chromium}=require("playwright")
const launch=()=>chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-gpu']})
const device=(width,height)=>({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500})
module.exports={launch,device}
