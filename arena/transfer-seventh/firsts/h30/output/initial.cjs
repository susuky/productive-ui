const run = require('./host.cjs');
run(async(pageAt)=>{
 for (let w of [1440,320,390]) {
  let p=await pageAt(w,'input/product/');
  console.log(w,await p.evaluate(()=>[innerWidth,innerHeight,Object.keys(FileOpen),Object.keys(Layers),document.querySelector('#main_menu').innerHTML.slice(0,1400)]));
  if (w===1440) {
    await p.getByText('File',{exact:true}).first().click();
    console.log(await p.evaluate(()=>document.body.innerText.slice(0,850)))
  } else await p.locator('#left_mobile_menu_button').tap();
  await p.screenshot({path:'output/native-menu-'+w+'.png'});
  await p.close();
 }
}).catch(e=>{console.error(e);process.exitCode=1});
