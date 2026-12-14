const {run}=require('./harness.cjs');
run('site',async (context,url)=>{
 for (const [w,h,f] of [[1440,900,'#fixtures/workshop.sqlite'],[390,640,'#fixtures/workshop.sql'],[320,480,'#fixtures/workshop.sqlite'],[1440,900,'']]){
  const c=await context(w,h),p=await c.newPage(); await p.goto(url+f);
  await p.waitForTimeout(370);
  const state=()=>p.evaluate(()=>({size:[innerWidth,innerHeight,document.body.scrollWidth],focus:document.activeElement.id,header:document.querySelector('h1').innerText,name:document.querySelector('#db-name').innerText,status:document.querySelector('#status').innerText,local:document.querySelector('#save-state').innerText,result:document.querySelector('#result').innerText.slice(0,80),draft:document.querySelector('#editor').innerText}));
  console.log(await state());
  if (f)await p.screenshot({path:'output/first-'+w+'.png'});
  if(w<400) {await p.locator('#workspace').tap(); console.log('tools',await p.locator('#manage').innerText()); if(w===320)await p.screenshot({path:'output/first-tools.png'})}
  await p.goto(url+'index.html');await p.waitForTimeout(250);console.log('reopened',await state());
  await c.close();
 }
})
