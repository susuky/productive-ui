require('./host.cjs')(async open=>{
 for (const keys of [['Tab','ArrowDown','ArrowDown','ArrowRight','Enter'],['Tab','ArrowDown','ArrowDown','ArrowRight','Space'],['o']]) {
 const p=await open(1440);
 p.on('console',x=>console.log(x.type(),x.text()));
 p.on('filechooser',async fc=>{console.log('FILECHOOSER');await fc.setFiles('input/fixtures/harbor-draft.json')});
 await p.evaluate(()=>{
  for(const e of ['click','keydown','keyup','focus'])window.addEventListener(e,x=>console.log(e,x.key,x.target.id,x.target.innerText?.slice(0,30),x.isTrusted,navigator.userActivation.isActive),true);
 });
 for(const key of keys){await p.keyboard.press(key);await p.waitForTimeout(80)}
 await p.waitForTimeout(500);
 console.log(await p.evaluate(()=>[AppConfig.layers.length,document.querySelector('#tmp').innerHTML,document.querySelector('.alertify-notifier')?.outerHTML]));
 await p.context().close();
 }
});
