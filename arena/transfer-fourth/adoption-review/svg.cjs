const fs=require('fs'),pa=require('path'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({headless:true,args:['--disable-gpu']});
try{const result={};
for(const input of process.argv.slice(2)){
 const filename=pa.resolve(input,'views/V08/1440x900/native/chart/calibration.svg');
 const kind=input.includes('/reviews/')?'published':'anonymous';
 const page=await b.newPage({viewport:{width:755,height:724}});
 await page.route('**/*',r=>r.request().url()==='http://chart.test/calibration.svg'?r.fulfill({path:filename,contentType:'image/svg+xml'}):r.abort());
 await page.goto('http://chart.test/calibration.svg');await page.evaluate(()=>document.fonts.ready);
 const info=await page.evaluate(()=>({root:document.documentElement.tagName,width:document.documentElement.getAttribute('width'),height:document.documentElement.getAttribute('height'),text:[...document.querySelectorAll('text')].map(el=>el.textContent),shapes:Object.fromEntries(['line','path','rect','circle','polyline'].map(s=>[s,document.querySelectorAll(s).length]))}));
 await page.screenshot({path:pa.join(__dirname,'svg-'+kind+'.png')});result[kind]=info;await page.close()
}
fs.writeFileSync(pa.join(__dirname,'svg-evidence.json'),JSON.stringify(result,null,2));
console.log(result.published.root,result.published.width,result.published.height,result.published.text.slice(0,4),result.published.shapes)
}finally{await b.close()}})()
