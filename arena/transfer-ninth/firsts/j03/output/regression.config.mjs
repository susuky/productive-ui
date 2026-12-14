import {defineConfig} from 'playwright/test';
import {options} from './browser.mjs';
export default defineConfig({testDir:'.',testMatch:'native.spec.js',outputDir:'native-results',reporter:'list',workers:1,retries:0,timeout:12000,use:{baseURL:process.env.APP_ORIGIN,locale:'en-US',deviceScaleFactor:1,viewport:{width:1440,height:900},launchOptions:options,serviceWorkers:'block'}});
