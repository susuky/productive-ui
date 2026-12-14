const actions=require('./actions.cjs')
require('./host.cjs')(async start=>{const {p,key,click,wait}=await actions(start,1440);
p.on('filechooser',c=>console.log('chooser',c.isMultiple()))
p.on('console',m=>console.log(m.type(),m.text().slice(0,160)));
await p.evaluate(()=>{for(const ev of ['keydown','click'])window.addEventListener(ev,e=>console.log(ev,e.target.id,navigator.userActivation.isActive),true); const o=FileOpen.open_file;FileOpen.open_file=()=>{console.log('opening',navigator.userActivation.isActive);o()}})
for(const k of ['Tab','ArrowDown','ArrowDown','ArrowRight','Enter','o','Control+o']){await key(k);await wait(150); console.log(k,await p.evaluate(()=>[document.activeElement.id,document.querySelector('#tmp').innerHTML]))}
await click('#main_menu_0_0');await click('#main_menu_1_2');await click('#main_menu_2_0');await wait(150)
})
