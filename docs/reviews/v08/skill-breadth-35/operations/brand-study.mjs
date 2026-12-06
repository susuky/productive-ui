import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const root='/home/nvidia/ping/productive-ui',dir=root+'/evidence/v08/skill-breadth-35/catalog';
const require=createRequire(root+'/package.json'),{chromium}=require('playwright'), AxeBuilder=require('@axe-core/playwright').default;
const works=[
 {id:'cypress',title:'A field, after the rain.',artist:'Vincent van Gogh',caption:'Wheat Field with Cypresses · 1889',file:'field-notes/cypress-landscape.jpg'},
 {id:'wave',title:'The shape of a wave.',artist:'Katsushika Hokusai',caption:'Under the Wave off Kanagawa · ca. 1830–32',file:'coastal-index/great-wave.jpg'},
 {id:'venice',title:'A city made of light.',artist:'J. M. W. Turner',caption:'Venice, from the Porch of Madonna della Salute · ca. 1835',file:'museum-card/venice-light.jpg'}
];
const hero=works[0];
const interactions=`
const works=${JSON.stringify(works)};
let selected=0;
let saved=JSON.parse(localStorage.getItem('pollen-saved')||'[]');
const status=document.querySelector('#status'),count=document.querySelector('#count'),save=document.querySelector('#save');
function paint(){const w=works[selected];document.querySelector('#art').src=w.file;document.querySelector('#art').alt=w.caption+' — '+w.artist;document.querySelector('#arttitle').textContent=w.title;document.querySelector('#artist').textContent=w.artist;document.querySelector('#caption').textContent=w.caption;save.textContent=saved.includes(w.id)?'Remove from collection':'Save this edition';save.setAttribute('aria-pressed',String(saved.includes(w.id)));count.textContent=saved.length;document.querySelectorAll('[data-work]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));}
document.querySelectorAll('[data-work]').forEach((b,i)=>b.onclick=()=>{selected=i;paint();status.textContent='';});
save.onclick=()=>{const id=works[selected].id;const remove=saved.includes(id);saved=remove?saved.filter(s=>s!==id):[...saved,id];localStorage.setItem('pollen-saved',JSON.stringify(saved));paint();status.textContent=remove?'Removed from your collection.':'Saved to your collection.';};
document.querySelector('#collection').onclick=()=>{const dialog=document.querySelector('dialog');const list=document.querySelector('#savedlist');list.replaceChildren();if(!saved.length){const p=document.createElement('p');p.textContent='Choose an edition to start your collection.';list.append(p);}else for(const id of saved){const w=works.find(w=>w.id===id);const b=document.createElement('button');b.textContent=w.title+' — '+w.artist;b.onclick=()=>{selected=works.indexOf(w);paint();dialog.close();save.focus();};list.append(b);}dialog.showModal();};
document.querySelector('#close').onclick=()=>document.querySelector('dialog').close();
paint();
`;
const body=`<header><a class="brand" href="./brand-field-notes.html" aria-label="Pollen Printroom"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2v28M2 16h28M6 6l20 20M26 6L6 26" stroke="currentColor" stroke-width="2.4"/></svg>Pollen<span>Printroom</span></a><button id="collection">Your collection <span id="count">0</span></button></header>
<main><section class="story"><div class="intro"><p class="edition">A considered collection of open art</p><h1>Make room <br>for a slower <br><em>kind of looking.</em></h1><p class="lede">Three works to live with. Find the one you keep coming back to.</p><div class="edition-choice"><h2 id="arttitle">${hero.title}</h2><p id="artist">${hero.artist}</p><button id="save" class="pui-action" aria-pressed="false">Save this edition <span aria-hidden="true">↗</span></button><p id="status" role="status"></p></div></div><figure><div class="mat"><img id="art" src="${hero.file}" alt="${hero.caption} — ${hero.artist}"></div><figcaption id="caption">${hero.caption}</figcaption></figure></section>
<section class="editions" aria-label="Choose an edition">${works.map((w,i)=>`<button data-work="${w.id}" aria-pressed="${i===0}"><img src="${w.file}" alt=""><span><strong>${w.title}</strong><small>${w.artist}</small></span><span class="index" aria-hidden="true">0${i+1}</span></button>`).join('')}</section></main>
<footer><p>Art belongs in everyday life.</p><a href="https://www.metmuseum.org/hubs/open-access">The Met Open Access · CC0</a></footer>
<dialog aria-labelledby="collection-title"><div class="dialoghead"><h2 id="collection-title">Your collection</h2><button id="close" aria-label="Close collection">×</button></div><div id="savedlist"></div></dialog>`;
const common=`
*{box-sizing:border-box}body{margin:0;color:var(--color-text);background:var(--color-background);font:16px/1.5 var(--type-body)}
button,a,input{font:inherit}button,a{-webkit-tap-highlight-color:transparent}button{cursor:pointer}a{color:inherit}button:focus-visible,a:focus-visible{outline:3px solid var(--color-accent);outline-offset:5px}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:24px;margin:0 48px;padding:27px 0;border-block-end:1px solid var(--color-border)}
.brand{display:flex;align-items:center;gap:9px;font:700 24px/1 system-ui;text-decoration:none;letter-spacing:-1.1px}.brand svg{width:29px;height:29px}.brand span{font:italic 20px Georgia;letter-spacing:-.3px;margin-inline-start:7px}
#collection{display:flex;align-items:center;gap:14px;border:0;background:transparent;color:inherit;padding:10px 0}#count{display:inline-grid;place-content:center;border:1px solid var(--color-border);border-radius:50%;min-width:28px;height:28px;font:12px system-ui}
main{max-width:1600px;margin:auto}.story{display:grid;grid-template-columns:1.05fr 1.1fr;gap:50px;padding:64px 48px 50px;align-items:center}.intro{min-width:0}.edition{font-size:13px;margin:0 0 24px;color:var(--color-accent)}
h1{font:400 clamp(48px,5.8vw,92px)/.99 var(--type-display);letter-spacing:-3.6px;margin:0 0 30px}h1 em{font-weight:400}p{margin:0}.lede{font-size:16px;max-width:310px;line-height:1.7}
.edition-choice{margin-block-start:36px}h2{font:400 23px/1.25 var(--type-display);margin:0 0 5px}#artist{font-size:13px;margin-block-end:20px}#save{min-width:210px;transition:background .15s}#status{font-size:13px;min-height:26px;margin-block-start:9px}
figure{margin:0;min-width:0}.mat{padding:28px;background:#fffdf7;box-shadow:0 20px 40px #2a2b1923;transform:rotate(-1deg)}.mat img{width:100%;height:auto;display:block}figcaption{font-size:11px;text-align:end;margin-block-start:23px;color:var(--color-accent)}
.editions{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;margin:0 48px 40px}.editions button{display:flex;gap:16px;align-items:center;text-align:start;color:inherit;padding:20px 0;border:0;border-block-start:1px solid var(--color-border);background:transparent;min-width:0}.editions button[aria-pressed=true]{border-block-start:3px solid var(--color-accent);padding-block-start:18px}.editions img{width:66px;height:60px;object-fit:cover}.editions strong{display:block;font:400 17px/1.3 var(--type-display)}.editions small{display:block;font-size:11px;margin-block-start:7px}.index{font:12px ui-monospace;margin-inline-start:auto;color:var(--color-accent)}
footer{padding:24px 0;border-block-start:1px solid var(--color-border);border-block-end:0;font-size:12px;color:var(--color-accent)}footer p{font:italic 18px Georgia}footer a{text-decoration:none}
dialog{border:1px solid var(--color-border);background:var(--color-background);color:var(--color-text);width:min(560px,calc(100vw - 32px));max-height:85dvh;padding:24px}dialog::backdrop{background:#173c3570}.dialoghead{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-block-end:20px}#close{width:44px;height:44px;border:1px solid var(--color-border);background:transparent;color:inherit;font-size:26px}#savedlist button{display:block;text-align:start;padding:20px 0;border:0;border-block-start:1px solid var(--color-border);color:inherit;background:transparent;width:100%}
@media(max-width:760px){header,footer{margin:0 22px;padding:20px 0}.brand{font-size:20px}.brand span{display:none}#collection{font-size:13px}.story{display:flex;flex-direction:column;align-items:stretch;padding:32px 22px;gap:24px}h1{font-size:52px;letter-spacing:-2px;line-height:1.03}h1 br{display:none}h1 em{display:block}.edition{margin-block-end:15px;font-size:12px}.lede{font-size:15px;max-width:unset}.edition-choice{margin-block-start:25px}.mat{padding:18px;transform:none}.editions{display:block;margin:0 22px 22px}.editions button{width:100%}.editions img{width:70px;height:64px}footer{flex-wrap:wrap;gap:12px}figcaption{font-size:10px;margin-block-start:12px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
`;
const alternative=`
.story{grid-template-columns:1.25fr .75fr;gap:60px;padding-block-start:44px}.story figure{order:-1}.mat{transform:none;padding:16px;background:var(--color-text);box-shadow:none}.intro h1{font-family:system-ui;font-size:58px;letter-spacing:-2.7px;font-weight:650;line-height:1.03}.intro h1 em{font-style:normal;color:var(--color-accent)}.edition{font-family:ui-monospace}.editions{gap:0}.editions button{padding:24px 16px;border:1px solid var(--color-border)}.editions button[aria-pressed=true]{border-color:var(--color-accent);background:#e9edfb}.brand span{font-family:ui-monospace;font-style:normal;font-size:16px}.edition-choice h2{font-family:system-ui;font-weight:650}
@media(max-width:760px){.story{display:flex}.story figure{order:0}.intro h1{font-size:44px}.editions button{padding:16px;margin-block-end:10px}.story{gap:25px}}
`;
for(const [id,extra] of [['field-notes',''],['ink-lab',alternative]]){
 const phone="@media(max-width:760px){header{padding:14px 0}.story{display:grid;grid-template-columns:1fr;padding:20px 22px;gap:14px}.story .intro{display:contents}.story .edition{display:none}.story h1,.story .intro h1{grid-row:1;font-size:34px;line-height:1.08;letter-spacing:-1.2px;margin:0}.story h1 em{display:inline}.story figure{grid-row:2;order:0}.mat{padding:14px}.mat img{width:auto;height:auto;max-width:100%;max-height:232px;margin:auto}.story .edition-choice{grid-row:3;margin:0;display:grid;grid-template-columns:minmax(0,1fr) 148px;gap:4px 12px;align-items:center}.edition-choice h2,.edition-choice h2#arttitle{font-size:18px;line-height:1.2;margin:0}.edition-choice #artist{grid-column:1;font-size:11px;margin:0}.edition-choice #save{grid-column:2;grid-row:1 / 3;min-width:0;width:148px;min-height:48px;font-size:13px;padding:10px 12px}.edition-choice #status{grid-column:1 / -1;min-height:18px;margin:0;font-size:11px}.story .lede{grid-row:4;font-size:14px;line-height:1.5}.editions{margin-block-start:12px}}";
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pollen Printroom</title><link rel="stylesheet" href="'+id+'/brand.css"><style>'+common+extra+phone+'</style><body class="pui-material">'+body+'<script>'+interactions+'</script></body></html>';
 await fs.writeFile(dir+'/brand-'+id+'.html',html);
}
await fs.writeFile(dir+'/brand-before.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pollen Printroom baseline</title><style>body{font:16px Arial;margin:24px}.brand svg{width:24px}.mat img{max-width:400px}.editions img{width:100px}dialog button{display:block}#status{min-height:24px}</style><body>'+body+'<script>'+interactions+'</script></body></html>');
const server=http.createServer(async(req,res)=>{try{let name=new URL(req.url,'http://localhost').pathname;const file=path.resolve(dir,'.'+name);if(!file.startsWith(dir+'/'))throw Error();const ext=path.extname(file);res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.jpg':'image/jpeg','.json':'application/json'})[ext]||'text/plain');res.end(await fs.readFile(file));}catch{res.writeHead(404).end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true}),records=[];
try{
 for(const name of ['before','field-notes','ink-lab']){
  const context=await browser.newContext(),page=await context.newPage({viewport:{width:1280,height:900}});
  await page.goto(url+'/brand-'+name+'.html');await page.locator('#art').waitFor();await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
  await page.screenshot({path:dir+'/brand-'+name+'-desktop.jpg',type:'jpeg',quality:85,fullPage:true});
  const record={name,viewport:'1280x900',hero:await page.locator('#arttitle').innerText()};
  await page.locator('#save').click();assert.equal(await page.locator('#count').innerText(),'1');
  await page.locator('[data-work=wave]').click();await page.locator('#save').click();await page.reload();assert.equal(await page.locator('#count').innerText(),'2');
  await page.locator('#collection').click();assert.equal(await page.locator('#savedlist button').count(),2);
  await page.locator('#savedlist button').nth(1).click();assert.equal(await page.locator('#arttitle').innerText(),'The shape of a wave.');
  await page.locator('#save').click();await page.reload();assert.equal(await page.locator('#count').innerText(),'1');
  record.journey='selected, saved two, reloaded, reopened collection, selected saved work, removed, reloaded';
  await page.setViewportSize({width:390,height:640});await page.screenshot({path:dir+'/brand-'+name+'-phone.jpg',type:'jpeg',quality:85,fullPage:true});
  record.phone={mainImage:await page.locator('#art').boundingBox(),primaryAction:await page.locator('#save').boundingBox(),scrollWidth:await page.evaluate(()=>document.documentElement.scrollWidth),innerWidth:390};
  if(name!=='before')assert.equal(record.phone.scrollWidth,390);
  if(name!=='before'){record.axeMain=(await new AxeBuilder({page}).analyze()).violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));await page.locator('#collection').click();record.axeDialog=(await new AxeBuilder({page}).analyze()).violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));await page.locator('#close').click();} records.push(record);await context.close();
 }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));await fs.writeFile(dir+'/brand-browser-second.json',JSON.stringify(records,null,2));}
console.log(JSON.stringify(records,null,2));
