const {test}=require('./browser.cjs');
test(async({p,id,btn,use,phone,paste,read,shot,example})=>{
  if(phone){
    await use(id('tool-freeform'));
    await p.touchscreen.tap(93,255);
    await p.touchscreen.tap(173,315);
    await use(id('tool-boxes'));
  }else{
    await p.mouse.move(345,310);await p.mouse.down();await p.mouse.move(500,392,{steps:10});await p.mouse.up();
    await use(id('tool-text'));await p.mouse.click(365,348);await p.keyboard.type('A&B');await p.keyboard.press('Enter');
  }
  console.log('native drawing',JSON.stringify(await read()));
  await use(btn('[undo]'));await use(btn('[redo]'));
  if(!phone){await use(id('tool-boxes'));await paste(example);}
  await use(id('export-button'));
  await use(btn('[preview]'));
  await use(p.getByRole('button',{name:/extended/}));
  await use(btn('basic'));
  await use(p.getByRole('button',{name:/none/}));
  await use(btn('# hash'));
  await use(id('copy-to-clipboard'));
  const clip=await p.evaluate(()=>navigator.clipboard.readText());
  console.log('copy equals preview',clip===await id('export-text').textContent(),JSON.stringify(clip.slice(-80)));
  await shot('native');
},true,[[1440,900],[320,480]]);
