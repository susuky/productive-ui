import {exercise} from './exercise.mjs';
await exercise(async({p,id,click,shot,paste,read,current,fixture,width,height,mobile,assert})=>{
 await shot('original');
 if(!mobile){
   await click(id('tool-boxes'));
   await p.mouse.move(540,350);await p.mouse.down();await p.mouse.move(670,410,{steps:6});await p.mouse.up();
   console.log('box',await current());
   await p.keyboard.press('Control+z');
 } else{
   await click(id('tool-freeform'));
   await p.touchscreen.tap(65,197);
   console.log('draw',await current());
   await click(p.getByTitle('Undo'));
 }
 await paste(fixture);
 const text=await current();
 assert.equal(text,fixture);
 await click(id('export-button'));
 await click(p.getByText('[preview]'));
 await shot('original-text');
 assert.equal(await id('export-text').textContent(),text);
 await click(id('copy-to-clipboard'));
 assert.equal(await read(),text);
 await click(p.getByRole('button',{name:/extended/}));
 await click(p.getByRole('button',{name:'basic'}));
 await click(p.getByRole('button',{name:/none/}));
 await shot('original-options');
 console.log('wrap geometry',await p.getByRole('button',{name:/semicolon/}).boundingBox());
 if(!mobile){
  await click(p.getByRole('button',{name:/semicolon/}));
  await click(id('copy-to-clipboard'));
  console.log(await read());
 }
 await click(id('export-button'));
 assert.equal(await current(),text);
 console.log('Baseline OK',width);
});
