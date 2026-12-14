const {run,harbor,fs,base}=require('./h.cjs'),{pal}=require('./palette.cjs')
run('harbor',async({fresh,dir,w,log})=>{
 const a=await fresh(null),x=pal(a),file=dir+'/Inlet.json'
 await x.make('Inlet',['#1273A9','#D24A61','#F4B942']);await x.panel(false);await x.panel();await x.change('Harbor dusk');await x.change(null,[2,'#1273A8']);await a.state('edited');await x.exp(file);await a.close()
 const e=await fresh(harbor,'mainsail'),b=pal(e)
 const {p,state,shot,tap,click,cycle}=e;await state('opened');await shot('a-open');await tap(74,76);await state('selected');await shot('b-select')
 await b.imp(file);await shot('c-ready');await b.paint('#1273A8');await b.panel(false);await state('paint');await shot('d-done');await cycle('paint')
 if(w===390){await p.setViewportSize({width:320,height:480});await e.settle()}
 await tap(74,76);await b.panel();await b.change(null,[2,'#12GG78']);await state('bad edit');await shot('invalid');log('bad edit message',await p.locator('#palette-message').textContent())
 await b.hex(2,'#38B37B');await click('#palette-save');await state('repair');await b.paint('#38B37B');await b.panel(false);await state('green');await shot('green');await b.panel();fs.writeFileSync(dir+'/bad.json','{"name":"Harbor dusk","colors":[')
 await b.imp(dir+'/bad.json');await state('bad import');await shot('badImport');log('bad import message',await p.locator('#palette-error').textContent());await b.imp(file);await state('reimport');await e.save('green');await e.close()
})
