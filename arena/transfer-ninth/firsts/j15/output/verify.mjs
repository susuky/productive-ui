import {api,sizes,serve,paste,shot,ready} from './run.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const prefix=process.argv[2]||'check';
const save=(s)=>s.replace(/[^a-z0-9-]/ig,'_');
function by(p,name){return p.getByRole('button',{name,exact:typeof name==='string'})}
const allText=p=>p.locator('svg text').allTextContents().then(rows=>rows.join('\n'));
const committed=p=>p.evaluate(()=>window.__asciiflow__.getCommittedText());
const current=p=>p.evaluate(()=>({mode:window.__asciiflow__.getToolMode(), zoom:window.__asciiflow__.getZoom(), offset:window.__asciiflow__.getOffset(), text:window.__asciiflow__.getCommittedText()}));
async function tabTo(p,loc){
 for(let n=0;n<23;n++){
  if(await loc.evaluate(el=>el===document.activeElement))return n;
  await p.keyboard.press('Tab')
 }
 throw new Error('Tab did not reach '+loc);
}
async function touchLine(p,x,y,toX,toY) {
 const client=await p.context().newCDPSession(p);
 const send=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 await send('touchStart',x,y);
 for(let i=1;i<=8;i++){ await p.waitForTimeout(45);await send('touchMove',x+(toX-x)*i/8,y+(toY-y)*i/8); }
 await p.waitForTimeout(130);
 await send('touchEnd');await client.detach();await p.waitForTimeout(350);
}
async function verifyFile(p,url,name,go){
 const expected=await allText(p);
 const button=by(p,'download SVG');
 const box=await button.boundingBox();
 assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=p.viewportSize().width&&box.y+box.height<=p.viewportSize().height,'download offscreen '+JSON.stringify(box));
 const [download]=await Promise.all([p.waitForEvent('download',{timeout:4500}),go(button)]);
 assert.equal(await download.failure(),null);
 assert.match(download.suggestedFilename(),/\.svg$/i);
 const file='output/'+prefix+'-'+name+'.svg';
 await download.saveAs(file);
 const body=fs.readFileSync(file);
 console.log(name,'downloaded',download.suggestedFilename(),body.length,body.subarray(0,185).toString());
 const saved=await p.context().newPage();
 const openUrl=url+'saved.svg';
 await saved.route(openUrl,route=>route.fulfill({contentType:'image/svg+xml',body}));
 await saved.goto(openUrl);
 const metrics=await saved.evaluate(async()=>{
   await document.fonts.ready;
   const svg=document.documentElement;
   const all=[...document.querySelectorAll('text')];
   const rows=all.map(el=>el.textContent);
   const first=all.findIndex(el=>el.textContent.includes('API'));
   const index=first<0?0:first;
   const row=all[index]; const range=document.createRange();
   if(row){range.selectNodeContents(row);window.getSelection().removeAllRanges();window.getSelection().addRange(range)}
   const b=svg.querySelector('g')?.getBBox();
   return {rows,selected:window.getSelection().toString(),index,
    xml:svg.nodeName,namespace:svg.namespaceURI,
    parseError:document.querySelector('parsererror')?.textContent,
    bad:!!document.querySelector('script,image,foreignObject,a,use,canvas'),
    space:svg.getAttribute('xml:space'),font:[...document.fonts].map(f=>f.status),
    size:svg.getAttribute('viewBox'),bbox:b?[b.x,b.y,b.width,b.height]:[]}
 });
 if(name==='desktop')await shot(saved,prefix+'-standalone');
 const {rows,...info}=metrics;console.log('reopened',name,info);
 assert.equal(metrics.xml,'svg'); assert.equal(metrics.namespace,'http://www.w3.org/2000/svg');
 assert.equal(rows.join('\n'),expected);assert.equal(metrics.bad,false);assert.equal(metrics.space,'preserve');
 assert.equal(metrics.selected,rows[metrics.index]); assert.deepEqual(metrics.font,['loaded']);
 const [, ,w,h]=metrics.size.split(' ').map(Number);
 const [x,y,bw,bh]=metrics.bbox;
 assert.ok(x>=0&&y>=0&&x+bw<=w&&y+bh<=h);
 await saved.close();await p.bringToFront();
 return expected;
}
async function desktop(p,url) {
 const id=s=>p.getByTestId(s);
 const key=s=>p.keyboard.press(s);
 const keyboard=async loc=>{await tabTo(p,loc);await key('Enter')};
 await keyboard(id('export-button'));
 assert.ok(await by(p,'download SVG').isDisabled());
 await key('Escape');
 console.log('empty and escape',await id('export-button').evaluate(b=>b===document.activeElement));
 await id('tool-text').click();await p.mouse.click(475,384);
 await paste(p,'┌─────────────┐   ┌──────────────┐\n│ API <A & B> ├──►│ Queue "next" │\n└─────────────┘   └──────┬───────┘\n                         ▼\n                  log  →  Ω\n\n   <svg>& \'single\'  ]]>  ✓');
 const original=await current(p);
 console.log('pasted',original);
 await keyboard(id('export-button'));
 await keyboard(by(p,/^character set:/));await key('ArrowDown');await key('Enter');
 await keyboard(by(p,/^wrap:/));await key('End');await key('Enter');
 const basic=await allText(p);
 assert.match(basic,/^; \+-/);assert.match(basic,/API <A & B>/);assert.match(basic,/\+-->/);
 await keyboard(by(p,'text preview'));
 assert.equal(await id('export-text').textContent(),basic);
 await keyboard(id('copy-to-clipboard'));assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),basic);
 console.log('keyboard basic + semicolon = text + clipboard');
 await keyboard(by(p,'SVG preview'));
 await by(p,/^character set:/).click();await by(p,'extended').click();
 await by(p,/^wrap:/).click();await by(p,'/***/').click();
 await shot(p,prefix+'-desktop');
 const wrapped=await verifyFile(p,url,'desktop',keyboard);
 assert.equal(wrapped,'/*\n'+original.text.split('\n').map(line=>' * '+line).join('\n')+'\n */');
 await key('Escape');assert.deepEqual(await current(p),original);
 console.log('escape retained drawing and viewport');
 await p.reload();await ready(p);
 await id('export-button').click();assert.equal(await allText(p),wrapped);console.log('reload retained drawing/settings');
 await id('export-button').click();await id('tool-text').click();await p.mouse.click(500,650);await p.keyboard.type('in progress');
 await id('export-button').click();
 assert.match(await allText(p),/in progress/);assert.equal(await committed(p),original.text);
 await by(p,/^wrap:/).click();await key('ArrowDown');await key('Escape');assert.equal(await committed(p),original.text);
 await key('Escape');assert.ok(await id('export-dialog').isHidden());
 await p.mouse.click(630,650);await p.keyboard.type('!');await key('Enter');assert.match(await committed(p),/in progress/);
 await key('Control+z');assert.equal(await committed(p),original.text);
 await key('Control+Shift+z');assert.match(await committed(p),/in progress/);
 console.log('draft kept editable through export, undo and redo');
}
async function phone(p,url,width){
 const id=s=>p.getByTestId(s);
 const tap=el=>el.tap();
 await tap(id('tool-boxes'));
 const y=Math.round(p.viewportSize().height/2);
 await touchLine(p,39,y-50,210,y+56);
 await tap(id('tool-arrow'));console.log('arrow tool selected',await p.evaluate(()=>window.__asciiflow__.getToolMode()));await touchLine(p,214,y,285,y);
 const original=await current(p);
 console.log('touch drawing',width,original);
 assert.match(original.text,/┌/);assert.match(original.text,/►/);
 await tap(id('export-button'));
 assert.equal(await allText(p),original.text);
 await tap(by(p,/^character set:/));await tap(by(p,'basic'));
 await tap(by(p,/^wrap:/));await tap(by(p,width===320?'; semicolon':'# hash'));
 await tap(by(p,'100%'));await tap(by(p,'fit'));
 const basic=await allText(p);
 assert.match(basic,width===320?/^; /:/^# /);assert.match(basic,/->/);
 await tap(by(p,'text preview'));assert.equal(await id('export-text').textContent(),basic);
 await tap(id('copy-to-clipboard'));assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),basic);
 await tap(by(p,'SVG preview'));
 await shot(p,prefix+'-'+width);
 await verifyFile(p,url,String(width),tap);
 await tap(id('export-button'));assert.deepEqual(await current(p),original);
 await tap(by(p,'[undo]'));assert.doesNotMatch(await committed(p),/►/);
 await tap(by(p,'[redo]'));assert.equal(await committed(p),original.text);
 await tap(id('export-button'));assert.equal(await allText(p),basic);
 console.log('phone passed',width);
}
await serve(async (open,url)=>{
 const pages=await Promise.all(sizes.map(open)); await Promise.all(pages.map(ready));
 for(const [i,p] of pages.entries()){
  const width=sizes[i].width;
  try{
   await p.bringToFront();
   if(i===0)await desktop(p,url);else await phone(p,url,width);
  }catch(e){
   console.error('FAIL',width,e);process.exitCode=1;
   await shot(p,prefix+'-fail-'+width);
  }
 }
});
