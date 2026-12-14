require('./check.cjs')(async ({open,assert,read})=>{
 const p=await open();
 const $=id=>p.locator('#'+id);
 const current=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')));
 const actual=async()=>[await $('key').textContent(),await $('target').inputValue()];
 const original=read('output/original-copy.json');
 await p.waitForSelector('#target');
 await p.evaluate(d=>{localStorage.setItem('gallery-desk/current-v1',JSON.stringify(d));localStorage.removeItem('gallery-desk/review-v1')},original);
 await p.reload();await p.waitForSelector('#target');
 assert.deepEqual(await current(),original);
 assert.equal(await $('key').textContent(),'guide.intro');
 await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'target');
 console.log('PASS legacy saved catalog, starts on first unfinished, Enter to edit');
 const custom={format:'gallery-catalog/1',project:'Pier 22',locale:'es',edition:'new',metadata:{artist:'P'},entries:[
  {key:'s.1',source:'{a} {b} {a}',target:'{b} {a}',status:'draft',note:'Text',reviewer:'Pat'},
  {key:'s.2',source:'Keeper',target:'Guardián',status:'approved',note:'ok'},
  {key:'s.3',source:'Last',target:'',status:'empty',note:'Last'},
 ]};
 await $('file').setInputFiles({name:'custom.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(custom))});
 await p.waitForFunction(()=>document.querySelector('#key').textContent==='s.1');
 await $('approve').click();
 assert.match(await $('problem').textContent(),/Missing \{a\}/);
 assert.deepEqual(await current(),custom);
 await $('target').fill('Prueba {b}');
 await $('draft').click();
 assert.equal((await current()).entries[0].status,'draft');
 assert.equal((await current()).entries[0].target,'Prueba {b}');
 await $('target').fill('Último');
 await $('next').click();
 assert.deepEqual(await actual(),['s.1','Prueba {b}']);
 await $('target').fill('Prueba {b} {a} {a}');
 await $('approve').click();
 assert.deepEqual(await actual(),['s.3','Último']);
 const expected=structuredClone(custom);
 Object.assign(expected.entries[0],{target:'Prueba {b} {a} {a}',status:'approved'});
 assert.deepEqual(await current(),expected);
 for(const [btn,file] of [['copy','custom-copy'],['publish','custom-pack']]){
   const [d]=await Promise.all([p.waitForEvent('download'),$(btn).click()]);await d.saveAs('output/'+file+'.json');
 }
 assert.deepEqual(read('output/custom-copy.json'),expected);
 assert.deepEqual(read('output/custom-pack.json'),{locale:'es',strings:{'s.1':'Prueba {b} {a} {a}','s.2':'Guardián','s.3':'Last'}});
 console.log('PASS arbitrary keys/locale, repeated slots, invalid draft, wrap, metadata, uncommitted edit excluded from both exports');
 await $('undo').click();assert.deepEqual(await actual(),['s.1','Prueba {b}']);
 await $('redo').click();assert.deepEqual(await actual(),['s.3','Último']);
 await $('filter').selectOption('approved');await $('pending').click();
 assert.deepEqual(await actual(),['s.3','Último']);
 await p.reload();await p.waitForSelector('#target');assert.deepEqual(await actual(),['s.3','Último']);
 await $('cancel').click();assert.deepEqual(await actual(),['s.3','']);
 console.log('PASS undo/redo while another unsaved edit exists, return across filter, reload, cancel');
});
