const assert=require('node:assert/strict');
require('./host.cjs')(async open=>{
 let a=await open(1440);const {page,info,shot}=a;
 const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.keyboard.press('o')]);
 await chooser.setFiles('input/fixtures/harbor.png');await page.waitForTimeout(350);
 for(const key of ['Tab','Tab','Enter','Enter']){await page.keyboard.press(key);console.log(key,(await info()).focus)}
 await page.waitForTimeout(120);
 assert.equal((await info()).focus,'proof-divider');
 for(const key of ['ArrowRight','Shift+ArrowRight','Tab','Tab'])await page.keyboard.press(key);
 assert.equal((await info()).focus,'proof-export');await shot('keyboard');
 const [download]=await Promise.all([page.waitForEvent('download'),page.keyboard.press('Enter')]);await download.saveAs('output/keys.png');
 await page.keyboard.press('Escape');await page.waitForTimeout(150);
 console.log('return',await info());assert.equal((await info()).focus,'proof-open');await a.context.close();
 for(const w of [320,390]) {
 a=await open(w);await a.tap('#next-menus');await a.page.waitForTimeout(150);await a.shot('menus');await a.menu('Help');await a.shot('help');
 await a.tap('#next-menus');await a.page.waitForTimeout(150);await a.pick('input/fixtures/harbor.png');console.log(await a.info());
 await a.context.close()
 }
})
