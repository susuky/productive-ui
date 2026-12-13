const run=require('./browser.cjs');
run('site',async(browser,url)=>{
  for(const [name,width,height] of [['desktop',1440,900],['phone',390,844],['small',360,640],['tablet',820,880]]){
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600});
    p.setDefaultTimeout(3000)
    p.on('pageerror',e=>console.error('pageerror',e.message))
    p.on('console',m=>{if(m.type()==='error')console.error('console',m.text())})
    const shot = async n => {
      await p.waitForTimeout(180);
      await p.screenshot({path:'output/'+name+'-'+n+'.png'})
      console.log(name,n,await p.evaluate(()=>[window.venueMap.getCenter(),window.venueMap.getZoom(),document.body.scrollWidth,document.body.scrollHeight]))
    }
    await p.goto(url);await shot('empty');
    let rect=await p.locator('#map').boundingBox();
    await p.mouse.click(rect.x+rect.width*.5,rect.y+rect.height*.48);
    await shot('new')
    await p.locator('#cancel').click();
    await p.setInputFiles('#file','input/samples/round.json');
    await p.waitForSelector('#list li');
    await shot('sample')
    await p.click('#home');await shot('home');
    await p.locator('#list li .open').nth(3).click();
    await shot('edit');
    await p.close()
  }
})
