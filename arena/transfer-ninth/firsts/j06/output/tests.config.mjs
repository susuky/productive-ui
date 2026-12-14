import {defineConfig} from 'playwright/test';
export default defineConfig({
  testDir:'.',testMatch:'upstream.spec.mjs',workers:1,outputDir:'./upstream-results',reporter:'list',
  webServer:{command:'python3 -m http.server 41206 --bind 127.0.0.1 --directory ../site',url:'http://127.0.0.1:41206',stderr:'pipe'},
  use:{baseURL:'http://127.0.0.1:41206',viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block',headless:true,
    launchOptions:{executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']}
  }
});
