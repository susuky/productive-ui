import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const c=await context.newCDPSession(page);
const shot=await c.send('Page.captureScreenshot',{format:'jpeg',quality:85,fromSurface:true,captureBeyondViewport:false});
fs.writeFileSync('/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/screens/active-native200-cdp.jpg',Buffer.from(shot.data,'base64'));
console.log(await c.send('Page.getLayoutMetrics'));

process.exit(0);
