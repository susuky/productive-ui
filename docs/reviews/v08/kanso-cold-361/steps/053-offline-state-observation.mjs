import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

console.log('online',await page.evaluate(()=>({online:navigator.onLine,own:Object.getOwnPropertyDescriptor(navigator,'onLine')?.get?.toString(),proto:Object.getOwnPropertyDescriptor(Navigator.prototype,'onLine')?.get?.toString()})));
const c=await context.newCDPSession(page);
await c.send('Network.enable');
await c.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
await c.send('Network.overrideNetworkState',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
console.log('forced',await page.evaluate(()=>navigator.onLine));
await page.reload({waitUntil:'domcontentloaded'});
console.log('reloaded',await page.evaluate(()=>navigator.onLine));
await page.screenshot({path:'/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/021-offline-protocol-state.jpg',quality:85});

process.exit(0);
