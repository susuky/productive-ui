const {targets,host,context,printJSON}=require('./start.cjs'), fs=require('node:fs'),path=require('node:path');
(async()=>{
  const target=targets.find(t=>t.alias===process.argv[2]);
  await host(target,async(browser,url)=>{
    const c=await context(browser,1440,900),p=await c.newPage();
    const dir=path.join(__dirname,'orientation',target.alias);fs.mkdirSync(dir,{recursive:true});
    await p.goto(url,{waitUntil:'networkidle'});await p.screenshot({path:path.join(dir,'first.png')});
    const screen=await p.locator('body').ariaSnapshot();
    fs.writeFileSync(path.join(dir,'screen.txt'),screen);
    console.log(screen);
    const controls=await p.locator('a,button,input,select,summary').evaluateAll(els=>els.map(el=>[el.tagName,el.getAttribute('id'),el.getAttribute('aria-label'),el.getAttribute('href'),el.getAttribute('title'),el.textContent.trim()].filter(Boolean).join(' '))); 
    printJSON(path.join(dir,'controls.json'),controls);console.log(controls.join('\n'));
    await c.close();
  });
})();
