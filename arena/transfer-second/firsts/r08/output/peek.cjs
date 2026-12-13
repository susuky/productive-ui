require('./harness.cjs')(async(b,u)=>{
 const p=await b.newPage();p.setDefaultTimeout(3000);p.on('pageerror',e=>console.log(e.message,e.stack));p.on('console',m=>{if(m.type()==='error') console.log(m.text())});
 for(const [width,height]of [[1280,800],[320,568]]){
  await p.setViewportSize({width,height});await p.goto(u+'site/');await p.waitForTimeout(440);
  console.log(await p.evaluate(()=>[document.querySelector('#error').textContent,document.querySelector('#nodeid').textContent,document.querySelector('#options').scrollWidth,document.querySelector('g.node')?.getBoundingClientRect().toJSON()]));
  await p.screenshot({path:'output/s'+width+'.jpg',quality:52});
 }
})
