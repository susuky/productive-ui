import {chromium} from 'playwright';
import {expect} from '/home/nvidia/ping/kanso/node_modules/@playwright/test/index.mjs';
import {writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const out=resolve('docs/cases/products/kanso/v08'),browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-dev-shm-usage']}),results=[];
try{
for(const [name,base] of [['before','http://127.0.0.1:4328'],['after','http://127.0.0.1:5199']])for(const [device,viewport] of [['desktop',{width:1440,height:960}],['phone',{width:390,height:844}],['narrow',{width:320,height:568}]]){
 const after=name==='after',ctx=await browser.newContext({viewport,locale:'zh-TW',timezoneId:'Asia/Taipei',reducedMotion:'reduce',serviceWorkers:'block'}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-12-04T12:00:00Z'));
 await page.goto(base+(after?'/?view=home':'/?view=list&scope=all'),{waitUntil:'domcontentloaded'});
 await expect(page.locator(after?'.desk-records':'#workspace-note-list')).toHaveAttribute('aria-busy','false');
 await page.evaluate(()=>document.fonts.ready);
 const capture=async(state)=>{await page.screenshot({path:out+'/matched-'+name+'-'+device+'-'+state+'.png'});results.push({name,device,viewport,state,overflow:await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth)),errors:[...errors]})};
 await capture('entry');
 const input=page.getByLabel(after?'搜尋全部知識':'搜尋筆記',{exact:true});await input.fill('快取');const result=page.locator(after?'.desk-record-open':'.note-open');
 await expect(result).toHaveCount(1);await expect(page.locator(after?'.desk-records':'#workspace-note-list')).toHaveAttribute('aria-busy','false');await capture('search');
 await result.click();await expect(page.getByLabel('筆記標題',{exact:true})).toHaveValue('快取不是越多越好');await expect(page.locator('.note-primary .bn-editor')).toBeVisible();await capture('edit');
 await page.getByRole('button',viewport.width<700?{name:/^返回(?:探索|筆記清單)$/}:{name:'上一頁',exact:true}).click();await expect(input).toHaveValue('快取');await expect(result).toBeVisible();await capture('return');
 await ctx.close();
}
}finally{await browser.close();await writeFile(out+'/matched-observations.json',JSON.stringify({method:'Same 14-note isolated backend, local fonts, fixed browser time, locale, timezone, viewport and search result. Before and after use their normal entry for finding a note. Both open the same note without modifying it.',results},null,2))}
console.log(JSON.stringify({captures:results.length,overflow:results.filter(x=>x.overflow),errors:results.flatMap(x=>x.errors)}));
