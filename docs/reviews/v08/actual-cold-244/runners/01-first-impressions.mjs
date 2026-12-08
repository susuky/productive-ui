import { withProduct, capture } from './review-runtime.mjs';
await withProduct('atlas',async(page)=>{await capture(page,'01-atlas-first-desktop');},{prefix:'01'});
await withProduct('kanso',async(page)=>{await capture(page,'01-kanso-first-desktop');},{prefix:'01'});
