const run=require('./host.cjs');
run(async(pageAt)=>{
 for(const w of [320,1440,390]){
  const p=await pageAt(w);
  const phone=w!==1440;
  const act=l=>phone?l.tap():l.click(), click=sel=>act(p.locator(sel));
  const shot=stage=>p.screenshot({path:'output/'+stage+'-'+w+'.png'});
  try {
   console.log('start',w,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,typeof FileSave.build_save_canvas]));
   await click('#main_menu_0_0');
   await act(p.getByText('Open',{exact:true}).first());
   await shot('menu');
   const [open]=await Promise.all([p.waitForEvent('filechooser'),act(p.getByText('Open File ...',{exact:false}).first())]);
   await open.setFiles('input/fixtures/harbor-draft.json');
   await p.waitForFunction(()=>AppConfig.layer.id===3);
   await p.waitForTimeout(200);
   await shot('editor');
   await click('#proof-start');
   if(phone) await click('#mobile_menu_button');
   await p.waitForTimeout(300);
   await shot('layers');
   await act(p.locator('#layers .visibility').first());
   if(phone) await click('#mobile_menu_button');
   await click('#proof-start');
   await p.waitForTimeout(230);
   console.log('proof',w,await p.evaluate(()=>[!!document.querySelector('#proof').open,AppConfig.layer.visible,AppConfig.layer.id,State.action_history_index,document.activeElement.id,document.querySelector('#proof-frame').getBoundingClientRect().toJSON()]));
   await shot('proof');
   await click('#proof-repin');await shot('confirm');
  }catch(e){console.error(w,e.message);await shot('smoke-error')}
  await p.close();
 }
})
