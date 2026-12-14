const {run}=require('./harness.cjs');
run('input/product',async (context,url)=>{
  for(const [width,height,file] of [[1440,900,'workshop.sqlite'],[390,640,'workshop.sql'],[320,480,'workshop.sqlite']]){
    const c=await context(width,height),p=await c.newPage();
    await p.goto(url+'#fixtures/'+file); await p.waitForSelector('#result td'); await p.waitForTimeout(160);
    console.log(file,await p.evaluate(()=>[innerWidth,innerHeight,editor.innerText,document.querySelector('#status').innerText,document.querySelector('#result').innerText]));
    if(width!==390)await p.screenshot({path:'output/before-'+width+'.png'});
    if(width>600){await p.keyboard.press('Control+a');await p.keyboard.insertText('select count(*) from confirmed_roster');await p.keyboard.press('Control+Enter');}
    else {await p.locator('#show-tables').tap();await p.getByRole('button',{name:'bookings'}).tap()}
    console.log(await p.locator('#result').innerText());await c.close()
  }
});
