require('./harness.cjs')(async({open,shot,assert,sample})=>{
  for (const [w,h,mobile,tag] of [[1440,900,false,'desktop'],[390,844,true,'mobile']]) {
    const p=await open(w,h,mobile);
    await shot(p,tag+'-empty');
    await p.locator('#file').setInputFiles('input/samples/round.json');
    await p.waitForSelector('#points .row');
    await shot(p,tag+'-sample');
    console.log(tag,await p.evaluate(()=>({v:JSON.parse(localStorage.getItem(localStorage.key(0))).view,m:venueMap.getCenter(),zoom:venueMap.getZoom(),w:document.body.offsetWidth,hr:document.body.offsetHeight,markers:Array.from(document.querySelectorAll('.point')).map(p=>p.getBoundingClientRect().toJSON()).map(p=>[p.x,p.y])})));
    await p.locator('#home').click();
    await shot(p,tag+'-home');
    await p.locator('#points .row').nth(2).click();
    await shot(p,tag+'-edit');
    await p.close();
  }
});
