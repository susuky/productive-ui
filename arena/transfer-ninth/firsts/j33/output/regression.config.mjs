import {defineConfig} from 'playwright/test';
const url='http://127.0.0.1:38933';
export default defineConfig({
  workers:2,retries:0,testMatch:'regression.spec.mjs',timeout:12500,reporter:'line',
  webServer:{command:'python3 -m http.server 38933 --bind 127.0.0.1 --directory ../site',url,stderr:'ignore'},
  use:{baseURL:url,viewport:{width:1440,height:900},headless:true,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block',
    launchOptions:{args:['--disable-gpu'],executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'}}
});
