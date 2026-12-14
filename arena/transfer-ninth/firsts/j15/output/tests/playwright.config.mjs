import { defineConfig } from 'playwright/test';
export default defineConfig({
  testDir: '.', outputDir:'./artifacts', workers:2, timeout:13000, reporter:'list',
  webServer:{command:'python3 -m http.server 34215 --bind 127.0.0.1 --directory ../../site', url:'http://127.0.0.1:34215/',timeout:8000,stderr:'ignore'},
  use:{baseURL:'http://127.0.0.1:34215/',viewport:{width:1440,height:900},locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',headless:true,
    launchOptions:{args:['--disable-gpu'],executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'}}
});
