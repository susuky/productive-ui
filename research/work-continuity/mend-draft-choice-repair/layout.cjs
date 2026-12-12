const {fs,path,server,chromium,start}=require('./server.cjs');
(async()=>{let browser;const dir=path.join(__dirname,process.argv[2]||'layout');fs.mkdirSync(dir);const records=[];
try{const url=await start();browser=await chromium.launch();for(const [width,height] of [[320,480],[320,680],[390,844],[1440,900]]){
 const c=await browser.newContext({viewport:{width,height},hasTouch:width<600,isMobile:width<600,locale:'en-US'}),p=await c.newPage();await p.goto(url);
 await p.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true}).click();await p.getByLabel('Starts',{exact:true}).fill('12:35');await p.waitForTimeout(180);
 const boxes=await p.evaluate(()=>Object.fromEntries(['#use-slot','label[for=end]','#start','#end'].map(s=>[s,document.querySelector(s).getBoundingClientRect().toJSON()])));
 const row={width,height,boxes,passed:boxes['#use-slot'].right<=boxes['label[for=end]'].left&&Math.abs(boxes['#start'].top-boxes['#end'].top)<1,visibleText:await p.locator('#use-slot').innerText()};records.push(row);
 await p.screenshot({path:path.join(dir,width+'x'+height+'.jpg'),quality:87});await p.getByRole('button',{name:'Move session to 12:20 PM–1:30 PM',exact:true}).click();row.moved=[await p.getByLabel('Starts',{exact:true}).inputValue(),await p.getByLabel('Ends',{exact:true}).inputValue()];row.passed=row.passed&&row.moved.join(',')==='12:20,13:30';await c.close();
 }fs.writeFileSync(path.join(dir,'results.json'),JSON.stringify(records,null,2));console.log(JSON.stringify(records.map(({width,height,passed,moved})=>({width,height,passed,moved}))));if(records.some(r=>!r.passed))process.exitCode=1;
}finally{await browser?.close();server.close()}})();
