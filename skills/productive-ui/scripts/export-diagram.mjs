#!/usr/bin/env node
/** Editorial HTML, SVG and actual browser PNG from an existing native reader result. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const args=process.argv.slice(2),options={width:1000,page:0};
for(let i=0;i<args.length;i++){
 const key=args[i];
 if(key==='--help'){console.log('node export-diagram.mjs result.json --out DIR --title TITLE --caption CAPTION [--audience TEXT] [--page 0] [--width 1000] [--css brand.css] [--module-root DIR]');process.exit(0);}
 if(!key.startsWith('--')){options.input=key;continue;}
 options[key.slice(2)]=args[++i];
}
if(!options.input||!options.out||!options.title||!options.caption)throw new Error('Supply reader result, --out, --title and --caption.');
const data=JSON.parse(await fs.readFile(options.input,'utf8')),model=data.pages.find(p=>p.index===Number(options.page));
if(!model)throw new Error('The selected page is absent from the reader result.');
const svg=model.native_svg || await fs.readFile(model.rendered_svg,'utf8');
const out=path.resolve(options.out),width=Number(options.width);
if(!Number.isFinite(width)||width<320)throw new Error('Use an output width of at least 320 CSS pixels.');
await fs.mkdir(out,{recursive:true});
await fs.writeFile(path.join(out,'diagram.svg'),svg);
const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const extra=options.css?await fs.readFile(options.css,'utf8'):'';
const events=model.sequence?.events||[];
const order=events.length?'<details><summary>Event order</summary><ol>'+events.map(e=>{
 const native=e.native_record||e;
 const label=native.message??native.label??native.comment??native.title??'';
 return '<li><strong>'+escape(e.kind)+'</strong> '+escape(native.from??native.source??native.participant??'')+
 (native.to||native.target?' → '+escape(native.to??native.target):'')+
 (label?' · '+escape(typeof label==='object'?JSON.stringify(label):label):'')+'</li>';
}).join('')+'</ol></details>':'';
const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(options.title)+'</title><style>'+
':root{color-scheme:light;--paper:#faf8f2;--ink:#173c35;--line:#d8ddd4}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,sans-serif}main{max-width:'+width+'px;margin:auto;padding:36px}h1{font:400 36px/1.15 Georgia,serif;letter-spacing:-.8px;margin:0 0 12px}header p{margin:0 0 24px;max-width:70ch}figure{margin:0}img{display:block;max-width:100%;height:auto;margin:auto}figcaption{font-size:13px;margin-block-start:20px;padding-block-start:16px;border-block-start:1px solid var(--line)}details{margin-block-start:24px}summary{cursor:pointer;min-height:44px;display:flex;align-items:center}li{margin-block-end:9px}footer{font-size:12px;margin-block-start:16px}@media(max-width:600px){main{padding:20px}h1{font-size:28px}}'+extra+
'</style><main><header><h1>'+escape(options.title)+'</h1>'+(options.audience?'<p>'+escape(options.audience)+'</p>':'')+'</header><figure><img src="diagram.svg" alt="'+escape(options.caption)+'"><figcaption>'+escape(options.caption)+'</figcaption></figure>'+order+'</main></html>';
await fs.writeFile(path.join(out,'index.html'),html);
const require=createRequire(path.resolve(options['module-root']||process.cwd(),'package.json'));
const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true});
let report;
try{
 const page=await browser.newPage({viewport:{width,height:700},deviceScaleFactor:2});
 await page.goto('file://'+path.join(out,'index.html'));
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
 await page.screenshot({path:path.join(out,'figure.png'),fullPage:true});
 report={input:options.input,page:Number(options.page),title:options.title,caption:options.caption,audience:options.audience||null,width,browser:browser.version(),semantic_status:model.semantic_status||model.native_status||null,review:data.review?.[String(options.page)]||null,outputs:['index.html','diagram.svg','figure.png'],createdAt:new Date().toISOString()};
}finally{await browser.close();}
await fs.writeFile(path.join(out,'delivery.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
