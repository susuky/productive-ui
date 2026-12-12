const {chromium,devices}=require('playwright'), assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--no-sandbox']});
 try {
 for(const width of [320,390]){
 const page=await browser.newPage({...devices['iPhone SE'],viewport:{width,height:568}});
 page.setDefaultTimeout(2500);
 page.on('pageerror',e=>console.log('pageerror',e));
 await page.goto('file://'+process.cwd()+'/app/index.html');
 await page.setInputFiles('#fileInput','export.json');
 await page.waitForTimeout(160);
 console.log('device',width,await page.evaluate(()=>[editor.getOption('inputStyle'),editor.getCursor(),document.documentElement.scrollWidth]));
 await page.tap('#toggle');
 await page.tap('#bookmarks .jump');
 await page.tap('#readbutton');
 await page.tap('#toggle');
 await page.tap('#chapters .jump:last-child');
 await page.tap('#readbutton');
 await page.waitForTimeout(140);
 const result=await page.evaluate(()=>[editor.getCursor().line,place.line,activeChapter?.name,document.documentElement.scrollWidth]);
 console.log('back',result);
 assert.deepEqual(result,[183,183,'Next steps',width]);
 await page.tap('#quick');
 await page.fill('#name','With touch');
 await page.tap('#commit');
 await page.tap('#toggle');
 await page.tap('#bookmarks .row:last-child button[aria-label^=Rename]');
 await page.fill('#name','Renamed on mobile');
 await page.tap('#commit');
 await page.tap('#bookmarks .row:last-child button[aria-label^=Remove]');
 await page.tap('#confirm');
 assert.equal(await page.locator('#bookmarks .jump').count(),1);
 console.log('touch passed');
 await page.close();
 }
 }finally{await browser.close()}
})();
