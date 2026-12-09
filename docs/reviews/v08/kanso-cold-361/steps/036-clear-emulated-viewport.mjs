import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

const client=await context.newCDPSession(page);
await client.send('Emulation.clearDeviceMetricsOverride');
console.log({innerWidth:await page.evaluate(()=>innerWidth),innerHeight:await page.evaluate(()=>innerHeight),dpr:await page.evaluate(()=>devicePixelRatio)});

process.exit(0);
