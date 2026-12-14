const {test}=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
async function selectAndCopy(page,target) {
  const b=await target.boundingBox();
  await page.mouse.move(b.x+1,b.y+b.height*.5);
  await page.mouse.down();
  await page.mouse.move(b.x+10*9-1,b.y+b.height*.5,{steps:12});
  await page.mouse.up();
  const selected=await page.evaluate(()=>getSelection().toString());
  console.log('Pointer selection',JSON.stringify(selected));
  assert.equal(selected,'SELECT  ME');
  await page.keyboard.press('Control+c');
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),selected);
}
test(async({p,ctx,id,btn,use,paste,read,shot})=>{
  await paste('SELECT  ME\n   |\n   └─► &<>');
  await use(id('export-button'));
  await use(btn('Preview SVG'));
  await p.evaluate(()=>document.fonts.ready);
  await selectAndCopy(p,p.locator('#export-panel svg text').first());
  const [d]=await Promise.all([p.waitForEvent('download'),use(btn('Download SVG'))]);
  const xml=fs.readFileSync(await d.path(),'utf8');
  const href=await p.evaluate(s=>URL.createObjectURL(new Blob([s],{type:'image/svg+xml'})),xml);
  const doc=await ctx.newPage();
  await doc.goto(href);
  await doc.evaluate(()=>document.fonts.ready);
  await selectAndCopy(doc,doc.locator('svg text').first());
  await doc.close();
  console.log('PASS drag selection and Ctrl+C in preview and independent SVG');
},false,[[1440,900]]);
