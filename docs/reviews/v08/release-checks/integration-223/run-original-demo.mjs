import { chromium } from 'playwright';
const launch = chromium.launch.bind(chromium);
chromium.launch = (options = {}) => launch({ ...options, channel: undefined, executablePath: process.env.PUI_BROWSER_EXECUTABLE });
await import('../../../../../scripts/verify-demo.mjs');
