const run=require('./run.cjs'), tools=require('./workflows.cjs'),assert=require('node:assert/strict');
run(async({pg:p,width,phone})=>{
 const {hit,shot,open,paintGesture}=tools(p,width,phone);
 await shot('entry');
 await hit('#menu-scroll');await shot('more');
 await hit('#main_menu_0_6');await shot('tools-menu');
 await hit('#menu-scroll');
 await open('input/fixtures/harbor.png');
 await hit('#proof-compare');await hit('#proof-first');await shot('pin');
 await hit('#left_mobile_menu_button');await shot('tools');
 await hit('#mobile_menu_button');await shot('layers');
 await hit('#mobile_menu_button');
 await paintGesture('#action_attributes',.90,.5,.03,.5);await shot('pressure');
 console.log(width,await p.evaluate(()=>[document.querySelector('#pressure').getBoundingClientRect().x,document.querySelector('#action_attributes').scrollLeft,document.querySelector('#mouse_info_size').innerText]))
},'site',[[320,480],[390,640]])
