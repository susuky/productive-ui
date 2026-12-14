import {run,example} from './browser.mjs';
await run(async ({page,id,press,paste,shot})=>{
 await page.locator('#logo-interstitial').waitFor({state:'hidden',timeout:5000});
 await paste(example);await press(id('export-button'));
 await page.addStyleTag({content:`
 [data-testid=export-dialog]{color:#2e3440;font:14px 'Source Code Pro';gap:6px}
 header,footer,nav{display:flex;align-items:center;gap:8px;justify-content:space-between}
 main{background:#dbe1ec; margin-inline:-8px; display:flex;place-content:center;align-items:center;height:214px; border-block:1px solid #b0b8c8;}
 svg{border:1px solid #b0b8c8; max-height:90%;max-width:96%; width:auto;height:auto;box-shadow:0 2px 3px #2e34401f}
 button{font:inherit;background:none;border:0;color:#395880;padding:4px}
 [aria-pressed=true]{font-weight:bold;box-shadow:inset 0 -2px;}
 .download{background:#365678;color:white;padding:8px;font-weight:bold;}
 .full{position:fixed; inset:4px; width:auto!important;background:#eceff4;border:1px solid #b0b8c8; padding:10px;}
 .full main{flex:1;margin-inline:-10px;}
 `});
 await page.evaluate(()=>{
 const menu=document.querySelector('[data-testid=export-dialog]');
 const rows=window.__asciiflow__.getCommittedText().split('\n');
 const context=document.querySelector('canvas').getContext('2d');context.font='20px "Source Code Pro"';
 console.log(context.measureText('│').width);
 menu.innerHTML='<header>character set ▾ &nbsp; wrap ▾</header><nav><button>[copy text]</button><button>[preview]</button><button aria-pressed="true">[SVG preview]</button></nav><main><svg viewBox="0 0 280 304" width="280" height="304"><rect fill="white" width="100%" height="100%"/>'+rows.map((row,index)=>'<text xml:space="preserve" x="20" y="'+(40+index*24)+'" font-size="20">'+row+'</text>').join('')+'</svg></main><footer><span>280 × 304 px</span><button class="download">↓ download SVG</button></footer>';
 menu.querySelector('header').innerHTML='<div>character set<br><button style="color:#16676b">extended ▾</button></div><div>wrap<br><button style="color:#83437a">none ▾</button></div>';
 });
 console.log('metrics in Source Code Pro',await page.evaluate(()=>[15,20,24].map(s=>{const context=document.querySelector('canvas').getContext('2d');context.font=s+'px "Source Code Pro"';return [...'M│─►┐'].map(c=>{const m=context.measureText(c);return [c,m.width,m.actualBoundingBoxAscent,m.actualBoundingBoxDescent,m.actualBoundingBoxLeft,m.actualBoundingBoxRight]})})));
 await shot('compact');await page.evaluate(()=>{
 const menu=document.querySelector('[data-testid=export-dialog]');menu.classList.add('full');menu.querySelector('nav').innerHTML='<strong>default.svg</strong> <button>[close]</button>';menu.prepend(menu.querySelector('nav'));menu.querySelector('footer span').innerHTML='[fit] 100%';});
 await shot('focus');
},[[320,480]]);
