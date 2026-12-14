import { run } from './harness.mjs'
import { readFile } from 'node:fs/promises'
const text = await readFile('input/inputs/api.txt','utf8')
await run(async({page,context,origin,shot,touch})=>{
 await context.grantPermissions(['clipboard-write','clipboard-read'],{origin})
 await page.evaluate(text=>navigator.clipboard.writeText(text),text)
 await page.keyboard.press('Control+v')
 await page.waitForTimeout(2600)
 await touch(page.getByTestId('export-button'))
 await page.addStyleTag({content:`
 .compare {display:flex;align-items:center;gap:10px;height:39px;justify-content:space-between}
 .compare strong{color:#406329}
 .compare i{color:#405e85;font-style:normal;font-weight:bold;border-bottom:2px solid #405e85}
 .sheet {display:flex;align-items:center;justify-content:center;height:235px;border:1px solid #aab6c8;background-color:#dce3ec;background-image:radial-gradient(#acb8c8 .65px, transparent .7px);background-size:10px 10px}
 .sheet pre {display:block;line-height:1.25;color:#2e3440;margin:0;background:white;padding:13px;white-space:pre;font-size:14px;box-shadow:0 2px 5px #0001}
 .full pre {background:white;box-shadow:none;width:100%;padding:15px 16px;font-size:17px;margin:auto;align-self:stretch}
 .full {overflow:auto;justify-content:start;align-items:start;display:block;background:white}
 `})
 const panel=page.getByTestId('export-dialog')
 for(const design of ['full','fit']){
  await panel.evaluate((p,{text,design})=>{
   p.style.gap='0'
   p.innerHTML='<div class="compare"><span>text　<i>SVG</i></span><strong>[download SVG]</strong></div><div class="compare"><span>chars　extended ▾</span> wrap none ▾</div><div class="sheet '+design+'"><pre></pre></div><div class="compare">default.svg　<span>fit　1:1</span></div>'
   p.querySelector('pre').textContent=text
  },{text,design})
  await shot('concept-'+design)
 }
},[[320,480]])
