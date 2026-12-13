#!/usr/bin/env node
/** Readable editorial HTML, unchanged SVG and an actual browser PNG. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const args=process.argv.slice(2),options={width:1000,page:0};
for(let i=0;i<args.length;i++){
 const key=args[i];
 if(key==='--help'){console.log('node export-diagram.mjs result.json --out DIR --title TITLE --caption CAPTION [--audience TEXT] [--lang en|zh-Hant] [--page 0] [--width 1000] [--css brand.css] [--module-root DIR]');process.exit(0);}
 if(!key.startsWith('--')){options.input=key;continue;}
 options[key.slice(2)]=args[++i];
}
if(!options.input||!options.out||!options.title||!options.caption)throw new Error('Supply reader result, --out, --title and --caption.');
const data=JSON.parse(await fs.readFile(options.input,'utf8')),model=data.pages.find(p=>p.index===Number(options.page));
if(!model)throw new Error('The selected page is absent from the reader result.');
const svg=model.native_svg||await fs.readFile(model.rendered_svg,'utf8');
const out=path.resolve(options.out),width=Number(options.width);
if(!Number.isFinite(width)||width<320)throw new Error('Use an output width of at least 320 CSS pixels.');
await fs.mkdir(out,{recursive:true});
await fs.writeFile(path.join(out,'diagram.svg'),svg);
const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const text=value=>typeof value==='object'&&value!==null?value.text??value.label??value.description??value.name??JSON.stringify(value):String(value??'');
const stylesheet=options.css&&path.resolve(options.css)===path.join(out,'styles.css')?'diagram.css':'styles.css';
const extra=options.css?await fs.readFile(options.css,'utf8'):'';
const events=model.sequence?.events||[],participants=model.sequence?.participants||[];
const names=new Map(participants.map(p=>[String(p.id),text(p.native_record?.description??p.description??p.label??p.native_record?.name??p.id)]));
const person=value=>Array.isArray(value)?value.map(person).join(', '):names.get(String(value))??text(value);
const lang=options.lang||(/[\u3400-\u9fff]/.test(options.title)?'zh-Hant':'en'),zh=lang.startsWith('zh');
const labels=zh?{order:'流程',open:'查看原圖',ALT:'條件',OPT:'可選步驟',LOOP:'重複',PAR:'同時進行',CRITICAL:'不可中斷',BREAK:'中止',RECT:'階段',ELSE:'其他情況',note:'備註',reply:'回覆給',to:'傳送給'}:{order:'Event order',open:'Open diagram',ALT:'Condition',OPT:'Optional',LOOP:'Repeat',PAR:'In parallel',CRITICAL:'Critical section',BREAK:'Break',RECT:'Section',ELSE:'Otherwise',note:'Note',reply:'Reply to',to:'To'};
const sequence=[],groups=[];
for(const e of events){
 const native=e.native_record||e,kind=String(e.kind||''),label=text(native.message??native.label??native.comment??native.title??'');
 const event=' data-event-index="'+escape(e.index??native.id??sequence.length)+'" data-event-kind="'+escape(kind)+'"';
 const start=kind.match(/^(.+)_START$/),end=kind.match(/^(.+)_END$/),alternative=kind.match(/^(.+)_ELSE$/);
 if(end&&groups.length){sequence.push('<li class="event-boundary" hidden'+event+'></li></ol></li>');groups.pop();continue;}
 if(alternative&&groups.length){sequence.push('</ol><p class="branch-heading"'+event+'><span>'+escape(labels.ELSE)+'</span>'+escape(label)+'</p><ol>');continue;}
 if(start){sequence.push('<li class="event-group"'+event+'><p class="branch-heading"><span>'+escape(labels[start[1]]||labels.RECT)+'</span>'+escape(label)+'</p><ol>');groups.push(start[1]);continue;}
 const from=native.from??native.source??native.participant,to=native.to??native.target;
 const route=from||to?'<p class="event-route"><span>'+escape(person(from))+'</span>'+(to?'<span class="event-arrow" aria-label="'+escape(kind.includes('DOTTED')?labels.reply:labels.to)+'">'+(kind.includes('DOTTED')?'⇢':'→')+'</span><span>'+escape(person(to))+'</span>':'')+'</p>':'';
 sequence.push('<li class="event-step"'+event+'>'+route+'<p class="event-message">'+escape(label||labels.note)+'</p></li>');
}
while(groups.length){sequence.push('</ol></li>');groups.pop();}
const order=events.length?'<details class="event-order" open><summary>'+escape(labels.order)+'</summary><ol class="sequence-list">'+sequence.join('')+'</ol></details>':'';
const viewBox=svg.match(/<svg\b[^>]*\bviewBox=["']\s*([-.\d]+)[ ,]+([-.\d]+)[ ,]+([-.\d]+)[ ,]+([-.\d]+)\s*["']/);
const svgWidth=Number(viewBox?.[3]||svg.match(/<svg\b[^>]*\bwidth=["']([\d.]+)(?:px)?["']/)?.[1]||width);
const css=':root{color-scheme:light;--paper:#faf8f2;--ink:#173c35;--line:#d8ddd4;--muted:#52655f}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,sans-serif}main{max-width:'+width+'px;margin:auto;padding:36px}h1{font:400 36px/1.15 Georgia,"Noto Serif",serif;letter-spacing:-.5px;margin:0 0 12px;overflow-wrap:anywhere}header p{margin:0 0 24px;max-width:70ch}figure{margin:0}.diagram-viewport{max-inline-size:100%;overflow:auto;border-radius:8px}.diagram-viewport:focus-visible{outline:2px solid var(--ink);outline-offset:4px}.diagram-viewport img{display:block;width:'+svgWidth+'px;max-width:none;height:auto;margin:auto}figcaption{font-size:14px;margin-block-start:20px;padding-block-start:16px;border-block-start:1px solid var(--line)}figcaption a{display:inline-flex;min-block-size:44px;align-items:center;color:inherit;margin-inline-start:12px;text-underline-offset:3px}.event-order{margin-block-start:24px}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600;gap:8px}summary:before{content:"−";font-size:20px;font-weight:400}details:not([open])>summary:before{content:"+"}.sequence-list,.event-group>ol{list-style:none;padding:0;margin:12px 0 0}.event-step{position:relative;padding:4px 0 22px 22px;border-inline-start:1px solid var(--line);margin:0 0 0 5px}.event-step:before{position:absolute;content:"";width:7px;height:7px;border-radius:50%;background:var(--ink);inset-inline-start:-4px;inset-block-start:12px}.event-route{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;margin:0;color:var(--muted);font-size:14px;overflow-wrap:anywhere}.event-arrow{flex:none}.event-message{font-size:16px;line-height:1.55;margin:5px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}.event-group{margin:0 0 22px 5px;padding:12px 16px;border-inline-start:2px solid var(--ink);background:#eef0e8;border-radius:0 8px 8px 0}.branch-heading{margin:0;font-weight:600;overflow-wrap:anywhere}.branch-heading>span{font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:.04em;display:block;color:var(--muted);margin-block-end:4px}.event-group .event-group{padding-inline:10px}.event-boundary[hidden]{display:none}@media(max-width:600px){main{padding:20px;display:flex;flex-direction:column}h1{font-size:28px}header{order:0}.has-sequence .event-order{order:1;margin-block-start:0}.has-sequence figure{order:2}.has-sequence .diagram-viewport{display:none}.event-route{font-size:15px}.event-step{padding-block-end:24px}.event-group{padding-inline:12px}figcaption a{margin-inline-start:0;margin-inline-end:12px}}'+extra;
await fs.writeFile(path.join(out,stylesheet),css);
const html='<!doctype html><html lang="'+escape(lang)+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(options.title)+'</title><link rel="stylesheet" href="'+stylesheet+'"><main class="'+(events.length?'has-sequence':'')+'"><header><h1>'+escape(options.title)+'</h1>'+(options.audience?'<p>'+escape(options.audience)+'</p>':'')+'</header><figure><div class="diagram-viewport" tabindex="0" aria-label="'+escape(options.title)+'"><img src="diagram.svg" alt="'+escape(options.caption)+'"></div><figcaption>'+escape(options.caption)+' <a href="diagram.svg">'+escape(labels.open)+'</a></figcaption></figure>'+order+'</main></html>';
await fs.writeFile(path.join(out,'index.html'),html);
const require=createRequire(path.resolve(options['module-root']||process.cwd(),'package.json'));
const {chromium}=require('playwright'),browser=await chromium.launch({headless:true});
let report;
try{
 const page=await browser.newPage({viewport:{width,height:700},deviceScaleFactor:2});
 await page.goto('file://'+path.join(out,'index.html'));
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
 // A static image can't scroll or open the original. Fit the diagram for this capture only.
 await page.addStyleTag({content:'.has-sequence .diagram-viewport{display:block}.diagram-viewport img{max-width:100%}figcaption a,summary:before{display:none}'});
 await page.screenshot({path:path.join(out,'figure.png'),fullPage:true});
 report={input:options.input,page:Number(options.page),title:options.title,caption:options.caption,audience:options.audience||null,width,browser:browser.version(),semantic_status:model.semantic_status||model.native_status||null,review:data.review?.[String(options.page)]||null,outputs:['index.html',stylesheet,'diagram.svg','figure.png'],sequence:{events:events.length,participants:participants.length,mobile:'Responsive event order with original participant names and nested branches',nativeSvg:'Unchanged original, linked from caption'},createdAt:new Date().toISOString()};
}finally{await browser.close();}
await fs.writeFile(path.join(out,'delivery.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
