const run=require('./run.cjs');
run(async({pg,width,phone})=>{
 const p=pg, name=process.argv[2];
 const shot=async n=>{await p.waitForTimeout(120);await p.screenshot({path:'output/'+name+'-'+width+'-'+n+'.png'})}
 const click=sel=>p.locator(sel)[phone?'tap':'click']();
 await shot('editor');
 await click('#main_menu_0_0'); await shot('file');
 await click('#main_menu_1_2'); await shot('open');
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click('#main_menu_2_0')]);
 await chooser.setFiles('input/fixtures/harbor-draft.json');
 await p.waitForFunction(()=>AppConfig.layers.length===2&&AppConfig.WIDTH===240);
 await shot('loaded');
 console.log(width,await p.evaluate(()=>[AppConfig.WIDTH,AppConfig.HEIGHT,AppConfig.layer.name,State.action_history_index,typeof FileSave.build_save_canvas]));
 await click('#proof-compare');await shot('first');
 await click('#proof-first');await shot('pin');
 if(phone){await click('#mobile_menu_button'); await p.waitForTimeout(260);await shot('layers');}
 await click('#layers .item:first-child .visibility');
 if(phone)await click('#mobile_menu_button');
 await click('#proof-compare');await shot('split'); await click('#proof-exit');
 await click('#main_menu_0_0');await click('#main_menu_1_5');await shot('export');
})
