import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const c=await context.newCDPSession(page);await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
async function tap(loc){const b=await loc.boundingBox();if(!b)throw Error('No visible target');await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(150);return b;}
const nav=await tap(page.getByRole('button',{name:'開啟導覽',exact:true}));
await page.getByRole('button',{name:/搜尋工作區/}).waitFor();
const search=await tap(page.getByRole('button',{name:/搜尋工作區/}));
await page.getByRole('combobox',{name:'搜尋與指令',exact:true}).fill('報到與收尾');
await page.waitForTimeout(250);
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/015-touch390-search-complete.jpg',quality:85});
await page.getByRole('combobox',{name:'搜尋與指令',exact:true}).press('Enter');
await page.setViewportSize({width:320,height:740});
const version=await tap(page.getByRole('button',{name:'版本歷史',exact:true}));
await page.getByLabel('選擇版本',{exact:true}).waitFor();
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/016-touch320-versions.jpg',quality:85});
console.log({nav,search,version,panel:await page.locator('.history-panel').isVisible()});
await tap(page.locator('.history-panel').getByRole('button',{name:'關閉面板',exact:true}));
await c.send('Emulation.setTouchEmulationEnabled',{enabled:false});
await page.setViewportSize({width:1440,height:900});
await page.getByRole('button',{name:'設定',exact:true}).click();
await page.getByRole('button',{name:'離線下載',exact:true}).click();
console.log((await page.locator('body').innerText()).slice(-2000));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/017-offline-download.png'});

process.exit(0);
