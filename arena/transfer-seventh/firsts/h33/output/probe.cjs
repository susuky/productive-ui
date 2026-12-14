require('./run.cjs')(async({pg:p,width})=>{
 console.log(await p.evaluate(()=>[document.querySelector('#action_attributes').innerHTML,AppConfig.TRANSPARENCY]))
 for (let key of ['Tab','Enter','ArrowDown','ArrowRight']){
 await p.keyboard.press(key);console.log(key,await p.evaluate(()=>document.activeElement.id));
 }
 const [c]=await Promise.all([p.waitForEvent('filechooser'),p.keyboard.press('Enter')]);await c.setFiles('input/fixtures/harbor.png');
 await p.waitForTimeout(300);
 console.log(await p.evaluate(()=>[AppConfig.layer.name,AppConfig.WIDTH,AppConfig.HEIGHT,document.activeElement.id]));
 for (let t=0;t<16;t++){
 await p.keyboard.press('Tab');console.log(t,await p.evaluate(()=>document.activeElement.id+' '+document.activeElement.tagName+' '+document.activeElement.className));
 if(await p.evaluate(()=>document.activeElement.id==='proof-pin'))break;
 }
 await p.keyboard.press('Enter');
 console.log('pin',await p.evaluate(()=>[document.activeElement.id,document.getElementById('proof-bar').className]));
 await p.keyboard.press('Enter');
 console.log('review',await p.evaluate(()=>[document.activeElement.id,document.getElementById('proof').open]));
 await p.keyboard.press('ArrowRight');await p.keyboard.press('Shift+ArrowRight');
 console.log(await p.evaluate(()=>[document.getElementById('proof-slider').getAttribute('aria-valuenow'),State.action_history_index]));
 await p.keyboard.press('Escape');
 console.log('editor',await p.evaluate(()=>[document.activeElement.id,document.getElementById('proof').open]));
},'site',[[1440,900]]);
