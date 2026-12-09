import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982');
const context=browser.contexts()[0]; const page=context.pages()[0];
page.setDefaultTimeout(12000);

import {captureState} from '../metrics.mjs';
console.log(await captureState(page,'active-native200','/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361'));

process.exit(0);
