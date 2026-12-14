import {run,example} from './browser.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const runName=process.argv[2]||'first';
await run(async ({page,width,mobile,press,shot,id,paste,context,origin})=>{
 await page.reload();await page.locator('canvas').waitFor();
 await paste(example);
 await press(id('export-button'));
 await shot(runName+'-export');
 await press(id('preview-svg'));
 const modal=id('svg-preview');await modal.waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await shot(runName+'-dialog');
 console.log('dialog',await modal.evaluate(el=>[el.open,document.activeElement.outerHTML.slice(0,100),el.scrollHeight,el.clientHeight,el.scrollWidth,el.clientWidth,el.querySelector('svg')?.getBoundingClientRect(),getComputedStyle(el.querySelector('text')).fontFamily]));
 const download=async()=>{
   const [d]=await Promise.all([page.waitForEvent('download'),press(id('download-svg'))]);
   console.log('downloaded',d.suggestedFilename());
   const file='output/'+runName+'-'+width+'.svg';
   await d.saveAs(file);const xml=fs.readFileSync(file,'utf8');console.log('xml start',xml.slice(0,225));
   const check=await page.evaluate(xml=>{const doc=new DOMParser().parseFromString(xml,'image/svg+xml');return [doc.querySelector('parsererror')?.innerText||doc.querySelector('parsererror')?.textContent,Array.from(doc.querySelectorAll('text'),n=>n.textContent).join('\n')]},xml);
   console.log('parsed',check[0]||check[1].slice(0,55));return check[1];
 }
 const original=await download();
 const controls=modal.locator('select');
 await controls.first().selectOption('basic');
 await controls.nth(1).selectOption('star-filled');
 await shot(runName+'-wrapped');
 const basic=await download();
 if(mobile) await press(modal.getByRole('button',{name:'Close SVG preview'}));
 else await page.keyboard.press('Escape');
 await modal.waitFor({state:'detached'});console.log('focus returned',await page.evaluate(()=>document.activeElement.outerHTML.slice(0,160)));
 await press(page.getByText('[preview]',{exact:true}));await press(id('copy-to-clipboard'));
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),await id('export-text').textContent());
 assert.equal(original,example);
 assert.equal(basic,await id('export-text').textContent());
 console.log('download parity OK');
},[[320,480],[1440,900],[390,640]]);
