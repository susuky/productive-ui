import {run} from './browser.mjs';
for(const root of ['input/product','site']) {
 await run(root,async (page,base)=>{
  const p=await page(1440,900);
  p.on('console',m=>{if(m.text().includes('✘'))console.log(root,m.text())});
  await p.route('https://**/*',r=>r.abort());
  await p.goto(base+'test/suite.html');
  try{ await p.waitForFunction(()=>/All tests passed|FAILED/.test(document.querySelector('#console').innerText),{},{timeout:12500}) } catch {}
  console.log(root,await p.locator('#console').textContent());
 })
}
