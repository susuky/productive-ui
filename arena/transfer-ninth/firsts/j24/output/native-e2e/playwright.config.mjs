import {defineConfig} from 'playwright/test'
export default defineConfig({
 testDir:'.',timeout:12000,workers:1,retries:0,reporter:'list',
 use:{baseURL:'http://127.0.0.1:38624/',viewport:{width:1440,height:900},locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',launchOptions:{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']}},
 webServer:{command:'python3 -m http.server 38624 --bind 127.0.0.1 --directory ../../site',url:'http://127.0.0.1:38624/',stdout:'ignore',stderr:'ignore'}
})
