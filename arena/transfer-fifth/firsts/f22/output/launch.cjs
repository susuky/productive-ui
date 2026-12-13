const {chromium}=require('playwright')
module.exports=()=>chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu','--no-sandbox']})
