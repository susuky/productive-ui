module.exports={
 testDir:'../app/tests/e2e',
 timeout:25000,
 expect:{timeout:5000},
 workers:2,
 reporter:'list',
 outputDir:'./upstream-results',
 use:{
   baseURL:'http://127.0.0.1:47153',
   launchOptions:{executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']}
 },
 webServer:{command:'python3 -m http.server 47153 --bind 127.0.0.1 --directory ../app/dist/editor',url:'http://127.0.0.1:47153/index.html',stderr:'ignore',timeout:9000}
}
