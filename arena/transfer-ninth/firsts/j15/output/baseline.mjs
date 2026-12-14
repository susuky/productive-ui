import {api,sizes,serve,paste,shot,ready} from './run.mjs';
await serve(async open=> {
 const pages=await Promise.all(sizes.map(open));
 await Promise.all(pages.map(ready));
 for (const [i,p] of pages.entries()){
  const id=name=>p.getByTestId(name);
  try{
   if (!i) {
    await id('tool-boxes').click(); await p.mouse.move(610,405);await p.mouse.down();await p.mouse.move(830,510,{steps:6});await p.mouse.up();
    await id('tool-text').click();await p.mouse.click(665,440);await p.keyboard.type('Queue & R&D');await p.keyboard.press('Enter');
    console.log('box',await p.evaluate(()=>window.__asciiflow__.getCommittedText()));
    await p.keyboard.press('Control+z');await p.keyboard.press('Control+Shift+z');
    await id('export-button').click();
    await p.getByText('[preview]',{exact:true}).click();
    await p.getByText(/^none /).click(); await p.getByText(/# hash/).click();
    await id('copy-to-clipboard').click();console.log('copied',await p.evaluate(()=>navigator.clipboard.readText()));
    await shot(p,'original-desktop');
   } else {
    console.log('export button',await id('export-button').boundingBox());
    await shot(p,'original-'+sizes[i].width);
    await id('export-button').tap({timeout:1300});await shot(p,'original-open-'+sizes[i].width);
   }
  }catch(e){console.log('failed',e.message);await shot(p,'original-fail-'+i)}
 }
});
