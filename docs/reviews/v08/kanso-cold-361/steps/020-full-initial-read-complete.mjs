import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const browser=await chromium.connectOverCDP('http://127.0.0.1:26982'); const context=browser.contexts()[0]; const page=context.pages()[0]; page.setDefaultTimeout(15000);
import {runFullReadback} from '../readback.mjs';
await runFullReadback(page,'initial-full-ui-complete','/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361/native-input-workspace.json','/home/nvidia/ping/productive-ui/evidence/v08/kanso-cold-361');
process.exit(0);
