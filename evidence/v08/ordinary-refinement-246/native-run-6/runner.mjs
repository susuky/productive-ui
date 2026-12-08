import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {isDeepStrictEqual} from 'node:util';
import {enlargeText, observeEnlargedText, restoreText} from './text-enlargement.f1.mjs';

const [repo, beforeRoot, afterRoot, outDir, selection = 'all'] = process.argv.slice(2);
const require = createRequire(path.join(repo, 'package.json'));
const {chromium} = require('playwright');
const axeModule = require('@axe-core/playwright');
const AxeBuilder = axeModule.default || axeModule;
const inputs = Object.fromEntries(await Promise.all(
  ['stillwork','photography','photography-owner','morrow','frame'].map(async name =>
    [name, JSON.parse(await fs.readFile(path.join(outDir,'inputs',name+'.json'),'utf8'))])
));
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png',
  '.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
let nextPort=25030;
async function serve(root) {
  const server = http.createServer(async (request,response) => {
    try {
      let file = path.join(root, decodeURIComponent(new URL(request.url,'http://local').pathname));
      if ((await fs.stat(file)).isDirectory()) file = path.join(file,'index.html');
      response.setHeader('Content-Type',mime[path.extname(file)] || 'application/octet-stream');
      response.end(await fs.readFile(file));
    } catch { response.writeHead(404); response.end('Not found'); }
  });
  await new Promise(resolve => server.listen(nextPort++,'127.0.0.1',resolve));
  return {server,url:'http://127.0.0.1:'+server.address().port};
}
const servers = {before:await serve(beforeRoot),after:await serve(afterRoot)};
const browser = await chromium.launch({
  executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  headless:true,
});
const cases = [];
const chosen = selection === 'all' ? null : new Set(selection.split(','));
const clone = value => structuredClone(value);
const omit = (value,keys) => Object.fromEntries(Object.entries(value).filter(([key]) => !keys.includes(key)));
const inputPath = name => path.join(outDir,'inputs',name+'.json');
const json = async (file,value) => fs.writeFile(file,JSON.stringify(value,null,2)+'\n');
function differences(a,b,at='$',found=[]) {
  if (isDeepStrictEqual(a,b) || found.length>=20) return found;
  if (a && b && typeof a==='object' && typeof b==='object') {
    for (const key of new Set([...Object.keys(a),...Object.keys(b)])) differences(a[key],b[key],at+'.'+key,found);
  } else found.push(at);
  return found;
}
async function runCase(product,variant,viewport,journey) {
  const id = variant+'-'+product+'-'+viewport.width;
  if (chosen && !chosen.has(id)) return;
  const directory = path.join(outDir,id);
  await fs.mkdir(directory,{recursive:true});
  const context = await browser.newContext({viewport,locale:'zh-TW',timezoneId:'UTC',acceptDownloads:true,reducedMotion:'reduce'});
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const record = {id,product,variant,viewport,completed:false,checks:[],observations:[],screens:[],auditFindings:[],pageErrors:[]};
  cases.push(record);
  page.on('pageerror',error => record.pageErrors.push(String(error)));
  let downloadNumber=0;
  const c = {
    page,context,record,directory,variant,phone:viewport.width<900,url:servers[variant].url,
    check(name,condition,detail={}) {
      record.checks.push({name,passed:!!condition,...detail});
      if (!condition) throw Error(name);
    },
    same(name,actual,expected) {
      this.check(name,isDeepStrictEqual(actual,expected),{differences:differences(actual,expected)});
    },
    improvement(name,condition,detail={}) {
      if (variant==='after') this.check(name,condition,detail);
      else record.observations.push({name,observed:!!condition,...detail});
    },
    async screen(name) {
      await page.evaluate(async () => {await document.fonts.ready;await new Promise(requestAnimationFrame);});
      const filename=name+'.jpg';
      await page.screenshot({path:path.join(directory,filename),type:'jpeg',quality:78,fullPage:false});
      record.screens.push(filename);
    },
    async fact(name,value) {await json(path.join(directory,name+'.json'),value);},
    async download(selector,label) {
      const pending=page.waitForEvent('download');
      await page.locator(selector).click();
      const file=await pending;
      const filename=String(++downloadNumber).padStart(2,'0')+'-'+label+path.extname(file.suggestedFilename());
      const target=path.join(directory,filename);
      await file.saveAs(target);
      return {target,bytes:await fs.readFile(target),name:file.suggestedFilename()};
    },
    async native(selector,label) {
      const file=await this.download(selector,label);
      return JSON.parse(file.bytes.toString('utf8'));
    },
    async audit(label) {
      const data=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
      const findings=data.violations.map(item=>({id:item.id,impact:item.impact,help:item.help,
        nodes:item.nodes.map(node=>({target:node.target,failureSummary:node.failureSummary}))}));
      record.auditFindings.push({label,findings});
      await this.fact('axe-'+label,findings);
    },
    async bounds(label) {
      const result=await page.evaluate(() => ({viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
      this.check(label+' has no page horizontal overflow',result.document<=result.viewport+1,{geometry:result});
    },
    async geometry(selectors) {
      return page.evaluate(selectors => Object.fromEntries(selectors.map(selector=>{
        const el=document.querySelector(selector);
        if(!el) return [selector,null];
        const r=el.getBoundingClientRect(),style=getComputedStyle(el);
        const top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);
        return [selector,{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,
          visibleHeight:Math.max(0,bottom-top),fontSize:style.fontSize,lineHeight:style.lineHeight,
          position:style.position,value:'value' in el?el.value:undefined,
          imageWidth:el.naturalWidth,imageHeight:el.naturalHeight,
          focused:document.activeElement===el}];
      })),selectors);
    },
    async offlineReload(readySelector) {
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await context.setOffline(true);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator(readySelector).waitFor({state:'attached'});
    }
  };
  try {
    await journey(c);
    c.check('no uncaught application error',record.pageErrors.length===0,{errors:record.pageErrors});
    record.completed=true;
  } catch(error) {
    record.error=String(error.stack||error);
    await c.screen('failure').catch(()=>{});
  } finally {
    await json(path.join(directory,'result.json'),record);
    await context.close();
    await json(path.join(outDir,'summary.json'),{sourceReview:'ordinary-cold-242',cases});
    console.log(JSON.stringify({id,completed:record.completed,checks:record.checks.length,
      failures:record.checks.filter(x=>!x.passed).map(x=>x.name),error:record.error?.split('\n')[0]}));
  }
}
async function menu(page,selector) {
  const opened=await page.locator(selector).evaluate(el=>el.open);
  if(!opened)await page.locator(selector+' > summary').click();
}
async function originalDownload(c,button,expected,label) {
  const file=await c.download(button,label);
  const data=expected.slice(expected.indexOf(',')+1);
  const expectedBytes=/;base64,/.test(expected)?Buffer.from(data,'base64'):Buffer.from(decodeURIComponent(data));
  c.check(label+' preserves complete original bytes',file.bytes.equals(expectedBytes),{bytes:file.bytes.length});
}
async function showFrameList(page) {
  if(await page.locator('#back-list').isVisible())await page.locator('#back-list').click();
}
async function exportFrame(c,label) {
  await showFrameList(c.page);
  await c.page.locator('#data-open').click();
  const value=await c.native('#export-workspace',label);
  await c.page.locator('[data-close="data-dialog"]').click();
  return value;
}
async function exportOwner(c,label) {
  const back=c.page.locator('[data-studio-action="back"]');
  if(await back.isVisible())await back.click();
  await menu(c.page,'#studio-transfer');
  return c.native('#studio-export',label);
}
async function textExercise(c,selector,label,exercise) {
  const page=c.page;
  for(const includeRoot of [false,true]) {
    const suffix=label+(includeRoot?'-root2x':'-descendants2x');
    const before=await page.locator(selector).inputValue();
    const report=await page.evaluate(enlargeText,{factor:2,includeRoot});
    await c.fact(suffix+'-initial-fonts',report);
    c.check(suffix+' applies exact 2x native text',report.complete,{fontMismatchCount:report.fontMismatchCount,appearanceMismatchCount:report.appearanceMismatchCount});
    if(label==='document-large'&&c.variant==='after'&&c.phone){
      const toolbar=await page.evaluate(()=>['#back-notes','#open-linked-conversation','.heading-actions>.outline-menu>summary','#preview-note','#save-note','.notes-data-menu>summary'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return {selector:s,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,visible:r.x>=0&&r.right<=innerWidth+1&&r.y>=0&&r.bottom<=innerHeight,uncovered:h===e||e.contains(h)};}));
      await c.fact(suffix+'-toolbar',toolbar);c.check(suffix+' every document toolbar action remains visible and unobscured',toolbar.every(x=>x.visible&&x.uncovered),{toolbar});
    }
    await page.locator(selector).focus();
    await page.locator(selector).press('Control+End');
    await c.fact(suffix+'-focus',await c.geometry([selector]));
    await c.screen(suffix+'-focus');
    const r=await page.locator(selector).boundingBox();
    const pointer={x:Math.max(10,Math.min(page.viewportSize().width-10,(r?.x||0)+30)),y:Math.min(650,Math.max(100,(r?.y||0)+40))};
    await c.fact(suffix+'-wheel-origin',await page.evaluate(({x,y})=>{
      const hit=document.elementFromPoint(x,y),ancestors=[];
      for(let el=hit;el;el=el.parentElement){
        const style=getComputedStyle(el),rect=el.getBoundingClientRect();
        ancestors.push({tag:el.localName,id:el.id,className:el.className,overflowY:style.overflowY,
          clientHeight:el.clientHeight,scrollHeight:el.scrollHeight,scrollTop:el.scrollTop,top:rect.top,bottom:rect.bottom});
      }
      return {x,y,ancestors};
    },pointer));
    await page.mouse.move(pointer.x,pointer.y);
    await page.mouse.wheel(0,240);
    const settleWheel=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const reachable=()=>page.locator(selector).evaluate(el=>{
      const r=el.getBoundingClientRect(),top=Math.max(0,r.top),bottom=Math.min(innerHeight,r.bottom);
      const x=Math.min(innerWidth-2,Math.max(2,r.left+r.width/2));
      const ys=[top+12,(top+bottom)/2,bottom-12].filter(y=>y>0&&y<innerHeight);
      return {x:r.x,y:r.y,width:r.width,height:r.height,visibleHeight:Math.max(0,bottom-top),
        focused:document.activeElement===el,viewportHeight:innerHeight,scrollY,
        uncovered:ys.some(y=>{const hit=document.elementFromPoint(x,y);return hit===el||el.contains(hit);})};
    });
    await settleWheel();
    const wheelSteps=[await reachable()];
    for(let attempt=0;attempt<7;attempt++){
      const last=wheelSteps.at(-1);
      if(last.visibleHeight>=44&&last.uncovered)break;
      await page.mouse.wheel(0,last.y<last.viewportHeight/3?-240:240);
      await settleWheel();wheelSteps.push(await reachable());
    }
    await c.fact(suffix+'-wheel-reachability',wheelSteps);
    const reached=wheelSteps.at(-1);
    c.check(suffix+' native field remains reachable after wheel',reached.visibleHeight>=44&&reached.uncovered,{geometry:reached});
    await c.fact(suffix+'-scrolled',await c.geometry([selector]));
    if(label==='owner-large')await c.fact(suffix+'-native-layout',await c.geometry(['.studio-detail-heading','.studio-followup-fields','#followup-status','#followup-date','#followup-notes','#studio-feedback']));
    c.same(suffix+' retains the complete native input',await page.locator(selector).inputValue(),before);
    if(exercise)await exercise(report,suffix);
    await c.bounds(suffix);
    await c.screen(suffix+'-scrolled');
    const observation=await page.evaluate(observeEnlargedText,suffix+'-after-native-operation');
    await c.fact(suffix+'-observed-fonts',observation);
    await page.evaluate(restoreText);
  }
}

async function stillwork(c) {
  const p=c.page,w=inputs.stillwork.workspace,t=w.tickets[0],note=w.notes.find(x=>x.id===1);
  async function transfer() {
    if(!await p.locator('.demo-options > summary').isVisible())await p.locator('#back-inbox').click();
    await menu(p,'.demo-options');
  }
  await p.goto(c.url+'/demo/?mode=after');
  await p.locator('#inbox-start-form').waitFor();
  await c.screen('01-empty-first');
  await c.fact('empty-composition',await c.geometry(['.entry-form','.entry-heading h1','.entry-message textarea','.entry-contact']));
  for(const key of ['subject','body','name','email'])await p.locator('#inbox-start-form [name="'+key+'"]').fill(t[key]);
  await p.locator('#inbox-start-form button[type="submit"]').click();
  await p.locator('[data-ticket="1"]').waitFor({state:'attached'});
  await p.locator('.thread-content h2').waitFor({state:'visible'});
  c.check('empty opening creates a real complete conversation',true);
  await transfer();
  await p.locator('#notes-import-file').setInputFiles(inputPath('stillwork'));
  await p.locator('#confirm-notes-import').click();
  await transfer();
  c.same('complete native workspace imported', (await c.native('#export-workspace','imported-workspace')).workspace,w);
  await p.locator('[data-ticket="1"]').click();
  await c.screen('02-full-conversation');
  c.same('every complete saved reply remains readable',await p.locator('.sent-message p').allTextContents(),t.replies);
  const replyGeometry=await c.geometry(['.sent-message','.sent-message p','.reply-download']);
  await c.fact('reply-composition',replyGeometry);
  c.improvement('replies have no repeated Saved reply header',await p.locator('.sent-message header').count()===0);
  const downloaded=await c.download('[data-download-reply="0"]','original-reply');
  c.same('reply download retains complete content',downloaded.bytes.toString('utf8'),
    'To: '+t.name+(t.email?' <'+t.email+'>':'')+'\nSubject: '+t.subject+'\nConversation: #'+t.id+'\n\n'+t.replies[0]);
  await p.locator('.thread-top > [data-open-linked-note]').click();
  await p.locator('#document-preview').waitFor();
  await c.screen('03-full-document');
  const sourceLevels=note.body.split('\n').flatMap(line=>{const match=/^(#{1,6}) /.exec(line);return match?[match[1].length]:[];});
  const renderedLevels=await p.locator('#document-preview').evaluate(el=>[...el.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h=>Number(h.tagName[1])));
  c.improvement('246 reading preserves every authored heading level',JSON.stringify(sourceLevels)===JSON.stringify(renderedLevels),{sourceLevels,renderedLevels});
  await c.fact('246-outline-layout',await c.geometry(['.notes-panel','.outline','#outline-links','.heading-actions>.outline-menu']));
  c.improvement('246 phone outline opens directly from the existing toolbar',!c.phone||await p.locator('.heading-actions>.outline-menu>summary').isVisible());
  if(c.variant==='after'&&c.phone){
    const row=await p.evaluate(()=>['#back-notes','#open-linked-conversation','.heading-actions>.outline-menu>summary','#preview-note','#save-note','.notes-data-menu>summary'].map(s=>{const e=document.querySelector(s),r=e.getBoundingClientRect();return {selector:s,top:r.top,bottom:r.bottom,height:r.height,width:r.width,left:r.left,right:r.right};}));
    await c.fact('246-toolbar-normal',row);c.check('246 normal mobile document actions occupy one existing row',Math.max(...row.map(x=>x.top))-Math.min(...row.map(x=>x.top))<5&&row.every(x=>x.height>=44&&x.left>=0&&x.right<=p.viewportSize().width),{row});
  }
  if(c.phone&&await p.locator('.heading-actions>.outline-menu>summary').isVisible()){
    await menu(p,'.outline-menu');await c.screen('246-direct-outline');await c.fact('246-open-outline',await c.geometry(['.outline-menu-items']));
    await p.locator('.outline-menu>summary').click();
  }

  for(const attachment of note.attachments||[]) {
    await p.locator('[data-open-image="'+attachment.id+'"]').click();
    await p.locator('#note-original-size').click();
    await originalDownload(c,'#note-original-download',attachment.dataURL,'document-original');
    await p.locator('#note-original-close').click();
  }
  const station=note.body.indexOf('## Station 17'),next=note.body.indexOf('## Station 18');
  const side=p.locator('#outline-links [data-offset="'+station+'"]');
  if(await side.isVisible())await side.click();
  else {
    if(!await p.locator('.outline-menu > summary').isVisible())await menu(p,'.notes-data-menu');
    await menu(p,'.outline-menu');
    await p.locator('.outline-menu [data-offset="'+station+'"]').click();
  }
  await c.screen('04-station17-read');
  await p.locator('#preview-note').click();
  const caret=await p.locator('#note-body').evaluate(el=>el.selectionStart);
  c.improvement('Read to Edit keeps the current long-document section',caret>=station&&caret<next,{caret,station,next});
  await c.screen('05-station17-edit');
  const savedSuffix='\n238：設備點交完成，仍保留完整 24 站原稿。';
  await p.locator('#note-body').press('Control+End');
  await p.keyboard.insertText(savedSuffix);
  await p.keyboard.press('Control+z');
  c.same('native document Undo restores the whole original text',await p.locator('#note-body').inputValue(),note.body);
  await p.keyboard.press('Control+Shift+z');
  c.same('native document Redo restores the edit',await p.locator('#note-body').inputValue(),note.body+savedSuffix);
  await p.keyboard.press('Control+s');
  await p.waitForFunction(()=>document.querySelector('#save-note').disabled);
  await p.reload();
  await p.locator('#note-body').waitFor({state:'attached'});
  c.same('saved complete document survives reload',await p.locator('#note-body').inputValue(),note.body+savedSuffix);
  if(await p.locator('#note-body').isHidden())await p.locator('#preview-note').click();
  const draftSuffix='\n238：待確認耳機電量，這一行保持未儲存。';
  await p.locator('#note-body').press('Control+End');
  await p.keyboard.insertText(draftSuffix);
  await c.offlineReload('#note-body');
  c.same('offline recovery retains unsaved complete document',await p.locator('#note-body').inputValue(),note.body+savedSuffix+draftSuffix);
  if(await p.locator('#note-body').isHidden())await p.locator('#preview-note').click();
  await textExercise(c,'#note-body','document-large');
  await c.context.setOffline(false);
  await p.locator('#open-linked-conversation').click();
  const reply=t.draft+'\n238：24 站動線已核對，請保留雨備通道。';
  await p.locator('#jump-reply').click();
  await p.locator('#reply-text').fill(reply);
  await p.keyboard.press('Control+Enter');
  await p.locator('.sent-message').last().waitFor();
  await transfer();
  const final=(await c.native('#export-workspace','completed-workspace')).workspace;
  const expected=clone(w);
  expected.tickets[0].replies.push(reply);expected.tickets[0].draft='';expected.tickets[0].status='waiting';
  expected.notes=expected.notes.map(n=>n.id===1?{...n,body:note.body+savedSuffix,time:final.notes.find(x=>x.id===1).time}:n);
  const pending=final.noteDrafts.find(n=>n.id===1);
  c.same('every pre-existing unsaved document retained',final.noteDrafts.filter(n=>n.id!==1),w.noteDrafts);
  c.same('pending document has complete text and originals',omit(pending,['time']),omit({...note,body:note.body+savedSuffix+draftSuffix},['time']));
  expected.noteDrafts=final.noteDrafts.map(n=>n.id===1?pending:w.noteDrafts.find(x=>x.id===n.id));
  expected.selectedNote=1;
  c.same('pre-existing full activity retained',final.activity.slice(0,w.activity.length),w.activity);
  expected.activity=final.activity;
  c.same('all records, originals, order and unrelated drafts retained',final,expected);
  if(c.phone)await p.locator('[data-ticket="1"]').click();
  await c.bounds('completed conversation');
  await c.audit('completed-conversation');
}

async function photography(c) {
  const p=c.page,client=inputs.photography,owner=inputs['photography-owner'];
  await p.goto(c.url+'/studies/plain-brief-photography/');
  await p.locator('.hero').waitFor();
  await c.screen('01-home-first');
  const hierarchy=await c.geometry(['.hero h1','.hero-aside .script','.hero-aside p']);
  await c.fact('home-composition',hierarchy);
  const entryLabel=await p.locator('.inquiry-link').getAttribute('aria-label');
  c.improvement('initial inquiry entry names the user action',entryLabel==='詢問拍攝',{entryLabel});
  c.improvement('Chinese hero remains visually primary',parseFloat(hierarchy['.hero-aside .script'].fontSize)<parseFloat(hierarchy['.hero h1'].fontSize)*.6,{hierarchy});
  await c.audit('home');
  await p.locator('.inquiry-link').click();
  await p.locator('#import-draft').setInputFiles(inputPath('photography'));
  await p.waitForFunction(name=>document.querySelector('#name').value===name,client.name);
  await menu(p,'#draft-menu');
  c.same('complete client draft imported',await c.native('#download-draft','imported-client'),client);
  const clientSuffix='\n238：請保留原始兩張參考圖，1 月 16 日 09:30 在騎樓集合，先確認兩位入鏡者的授權。';
  await p.locator('#notes').focus();
  await p.locator('#notes').press('Control+End');
  await p.keyboard.insertText(clientSuffix);
  await p.locator('#save-draft').click();
  await c.screen('02-client-full-inquiry');
  await menu(p,'#draft-menu');
  const clientFile=await c.download('#download-draft','saved-client');
  const savedClient=JSON.parse(clientFile.bytes.toString('utf8'));
  c.same('client saves all fields and original images',omit(savedClient,['updatedAt','savedAt']),omit({...client,notes:client.notes+clientSuffix},['updatedAt','savedAt']));
  await p.locator('#open-handoff').click();
  c.improvement('246 attached originals keep complete EML as primary',await p.locator('#download-email').evaluate(el=>el.classList.contains('primary')));
  await c.screen('246-originals-handoff');
  const eml=await c.download('#download-email','client-handoff');
  const mail=eml.bytes.toString('utf8').replace(/\r\n/g,'\n');
  const jsonPart=mail.split('--manri-inquiry-draft').find(part=>part.includes('filename="manri-inquiry.json"'));
  c.check('native EML contains the original JSON attachment',!!jsonPart);
  const attached=JSON.parse(Buffer.from(jsonPart.slice(jsonPart.indexOf('\n\n')+2).replace(/\s/g,''),'base64').toString('utf8'));
  c.same('EML attachment retains all client fields and original bytes',attached,savedClient);
  for(const originalFile of savedClient.clientReferences){
    const mimePart=mail.split('--manri-inquiry-draft').find(part=>part.includes('Content-ID: <'+originalFile.id+'@manri>'));
    c.check('246 EML includes original '+originalFile.name,!!mimePart);
    const bytes=Buffer.from(mimePart.slice(mimePart.indexOf('\n\n')+2).replace(/\s/g,''),'base64');
    const expected=Buffer.from(originalFile.dataUrl.split(',')[1],'base64');
    c.check('246 EML preserves bytes of '+originalFile.name,bytes.equals(expected),{bytes:bytes.length});
  }
  await p.locator('#close-handoff').click();
  await p.goto(c.url+'/studies/plain-brief-photography/#studio');
  await p.locator('#studio-import-file').setInputFiles(inputPath('photography-owner'));
  await p.locator('#studio-confirm-import').click();
  c.same('complete photographer workspace imported',await exportOwner(c,'imported-owner'),owner);
  const selected=owner.selectedId,original=owner.inquiries.find(item=>item.id===selected);
  await p.locator('[data-studio-entry="'+selected+'"]').click();
  await p.reload();
  const selectedRow=await p.locator('[data-studio-entry][aria-current="true"]').getAttribute('data-studio-entry');
  const detailVisible=await p.locator('#followup-notes').isVisible();
  c.improvement('reload returns to the selected photographer case',selectedRow===selected&&detailVisible,{selectedRow,detailVisible});
  if(!detailVisible)await p.locator('[data-studio-entry="'+selected+'"]').click();
  await c.screen('03-owner-selected');
  await c.fact('owner-composition',await c.geometry(['.studio-layout','#studio-followup','.studio-inquiry','.studio-detail-heading']));
  for(const originalFile of original.inquiry.clientReferences) {
    await p.locator('[data-studio-media="'+originalFile.id+'"]').click();
    await p.locator('#studio-media-size').click();
    await originalDownload(c,'#studio-media-download',originalFile.dataUrl,'owner-original');
    await p.locator('#studio-media-close').click();
  }
  const plan=original.notes+'\n238：1 月 12 日回覆雨備安排；1 月 16 日 09:30 兩人集合，先拍騎樓，再進室內。';
  await p.locator('#followup-status').selectOption('contacted');
  await p.locator('#followup-date').fill('2027-01-12');
  await p.locator('#followup-notes').fill(plan);
  await p.locator('#save-followup').click();
  await p.waitForFunction(()=>document.querySelector('#save-followup').disabled);
  const pendingPlan=plan+'\n238：尚待客戶回覆定金，保留為未儲存追蹤。';
  await p.locator('#followup-notes').focus();
  await p.locator('#followup-notes').press('Control+End');
  await p.keyboard.insertText('\n238：尚待客戶回覆定金，保留為未儲存追蹤。');
  await p.reload();
  if(!await p.locator('#followup-notes').isVisible())await p.locator('[data-studio-entry="'+selected+'"]').click();
  c.same('photographer recovers the full unsaved arrangement',await p.locator('#followup-notes').inputValue(),pendingPlan);
  if(await p.locator('[data-studio-action="back"]').isVisible())await p.locator('[data-studio-action="back"]').click();
  await menu(p,'#studio-transfer');
  await p.locator('#studio-import-file').setInputFiles(eml.target);
  await p.locator('#studio-import-dialog').waitFor();
  const accepted=await p.locator('#studio-confirm-import').isVisible();
  c.improvement('photographer directly imports the app-produced EML',accepted,{error:await p.locator('#studio-import-error').textContent()});
  await c.screen('04-eml-import');
  if(!accepted) {
    await p.locator('#studio-cancel-import').click();
    await p.locator('#studio-import-file').setInputFiles(clientFile.target);
    c.record.observations.push({name:'before continuation',method:'the separately downloaded native client JSON supplies the same complete inquiry'});
  }
  await p.locator('#studio-confirm-import').click();
  if(!await p.locator('#followup-notes').isVisible())await p.locator('[data-studio-entry][aria-current="true"]').click();
  const newId=await p.locator('[data-studio-entry][aria-current="true"]').getAttribute('data-studio-entry');
  const newPlan='238：收到完整詢問與原圖；1 月 16 日 09:30 兩人，雨天保留騎樓動線。';
  await p.locator('#followup-status').selectOption('booked');
  await p.locator('#followup-date').fill('2027-01-15');
  await p.locator('#followup-notes').fill(newPlan);
  await p.locator('#save-followup').click();
  await p.waitForFunction(()=>document.querySelector('#save-followup').disabled);
  const newPending=newPlan+'\n238：明早確認天氣，這行暫留草稿。';
  await p.locator('#followup-notes').focus();
  await p.locator('#followup-notes').press('Control+End');
  await p.keyboard.insertText('\n238：明早確認天氣，這行暫留草稿。');
  await c.offlineReload('#followup-notes');
  if(!await p.locator('#followup-notes').isVisible())await p.locator('[data-studio-entry="'+newId+'"]').click();
  c.same('offline EML follow-up recovers its complete draft',await p.locator('#followup-notes').inputValue(),newPending);
  await textExercise(c,'#followup-notes','owner-large');
  await c.context.setOffline(false);
  await c.screen('05-owner-completed');
  await c.audit('owner-completed');
  const final=await exportOwner(c,'completed-owner');
  c.same('unrelated inquiries and complete histories remain identical',final.inquiries.filter(item=>item.id!==selected&&item.id!==newId),owner.inquiries.filter(item=>item.id!==selected));
  const updated=final.inquiries.find(item=>item.id===selected),added=final.inquiries.find(item=>item.id===newId);
  c.same('saved owner values retain all original inquiry data',omit(updated,['status','nextDate','notes','updatedAt','history']),omit(original,['status','nextDate','notes','updatedAt','history']));
  c.same('saved owner arrangement',{status:updated.status,nextDate:updated.nextDate,notes:updated.notes},{status:'contacted',nextDate:'2027-01-12',notes:plan});
  c.same('earlier owner history retained',updated.history.slice(0,-1),original.history);
  c.same('owner history records the complete previous arrangement',updated.history.at(-1).from,{status:original.status,nextDate:original.nextDate,notes:original.notes});
  c.same('EML-created inquiry retains complete client JSON',added.inquiry,savedClient);
  c.same('EML follow-up saved completely',{status:added.status,nextDate:added.nextDate,notes:added.notes},{status:'booked',nextDate:'2027-01-15',notes:newPlan});
  c.same('both complete pending arrangements retained',final.drafts,{...owner.drafts,[selected]:{status:'contacted',nextDate:'2027-01-12',notes:pendingPlan},[newId]:{status:'booked',nextDate:'2027-01-15',notes:newPending}});
  c.same('all cases and selected EML case retained', {ids:final.inquiries.map(x=>x.id),selectedId:final.selectedId},
    {ids:[...owner.inquiries.map(x=>x.id),newId],selectedId:newId});
  await p.goto(c.url+'/studies/plain-brief-photography/#inquiry');
  await menu(p,'#draft-menu');
  c.same('photographer actions preserve the client workspace',await c.native('#download-draft','client-after-owner'),savedClient);
  await c.bounds('completed client');
}

async function morrow(c) {
  const p=c.page,original=inputs.morrow,job=original.jobs.find(x=>x.id==='MP-1044');
  await p.goto(c.url+'/studies/morrow-press/');
  await p.locator('#quantity').waitFor();
  await p.locator('#import-file').setInputFiles(inputPath('morrow'));
  await p.locator('#confirm-import').click();
  await menu(p,'#workspace-menu');
  c.same('complete print workspace imported',await c.native('#export','imported-print'),original);
  await p.locator('#home').click();
  await p.locator('[data-job="'+job.id+'"]').click();
  await c.screen('01-full-print-job');
  await c.fact('246-art-spec-proportion',await c.geometry(['.specimen','.job-form','.quote','#total','#save']));
  const savePair=await c.geometry(['#total','#save']);
  c.improvement('246 mobile live estimate accompanies fixed Save',!c.phone||(savePair['#total'].visibleHeight>0&&savePair['#save'].visibleHeight>0&&Math.max(savePair['#total'].y,savePair['#save'].y)<Math.min(savePair['#total'].bottom,savePair['#save'].bottom)),{geometry:savePair});
  await p.locator('.breakdown>summary').click();
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const breakdown=await c.geometry(['#cost-lines','.quote','.job-form']);
  c.improvement('246 opening price breakdown exposes every amount',breakdown['#cost-lines'].bottom<=Math.min(c.record.viewport.height,breakdown['.quote'].y)+1&&breakdown['#cost-lines'].y>=0,{geometry:breakdown});
  await c.screen('246-price-breakdown-open');
  await p.locator('.breakdown>summary').click();

  await p.locator('#ink1').scrollIntoViewIfNeeded();
  const inksGeometry=await c.geometry(['#ink1','#ink2']);
  c.improvement('ordinary mobile ink selectors share a comparison row',!c.phone||Math.abs(inksGeometry['#ink1'].y-inksGeometry['#ink2'].y)<2,{geometry:inksGeometry});
  const changed={...job,quantity:288,format:'A5',paper:'fern160',inks:['Cobalt','Orange'],sides:1,trim:false,due:'2026-12-26',status:'Draft'};
  async function specifications() {
    await p.locator('#quantity').fill(String(changed.quantity));
    for(const key of ['format','paper','sides','status'])await p.locator('#'+key).selectOption(String(changed[key]));
    await p.locator('#ink1').selectOption(changed.inks[0]);
    await p.locator('#ink2').selectOption(changed.inks[1]);
    await p.locator('#trim').uncheck();
    await p.locator('#due').fill(changed.due);
  }
  await specifications();
  await p.locator('#save-message').click();
  await c.screen('02-native-pending-review');
  await p.locator('[data-close="changes-dialog"]').click();
  await p.locator('#discard').click();
  await menu(p,'#workspace-menu');
  c.same('native Discard restores all unsaved specifications',await c.native('#export','after-discard'),original);
  await specifications();
  const suffix='\n238：每包 36 份，共八包。正式開印前以原始圖稿核對右下角簽名與兩色套印；留白保持 12 mm，先送一份實體樣張到櫃台確認。';
  await p.locator('#notes').focus();
  await p.locator('#notes').press('Control+End');
  await p.keyboard.insertText(suffix);
  await p.keyboard.press('Control+z');
  c.same('native note Undo restores the original complete note',await p.locator('#notes').inputValue(),job.notes);
  await p.keyboard.press('Control+Shift+z');
  c.same('native note Redo restores the added production instruction',await p.locator('#notes').inputValue(),job.notes+suffix);
  await p.locator('#notes').press('Control+End');
  await p.mouse.wheel(0,260);
  const comparison=await c.geometry(['#notes','#artwork','.work-heading','#save']);
  await c.fact('long-specification-comparison',comparison);
  c.improvement('original artwork remains visible during long mobile editing',!c.phone||(comparison['#artwork'].visibleHeight>=35&&comparison['#artwork'].width>=72),{geometry:comparison});
  await c.screen('03-long-note-with-artwork');
  await p.locator('#save').click();
  await p.waitForFunction(()=>document.querySelector('#save-message').dataset.label==='Saved on this device');
  await p.reload();
  await p.locator('#notes').waitFor();
  c.same('saved complete print notes recover',await p.locator('#notes').inputValue(),job.notes+suffix);
  await p.locator('#open-art').click();
  const svg=await c.download('#download-original','original-svg');
  c.same('original SVG is retained byte for byte',svg.bytes.toString('utf8'),original.artworks[job.art]);
  await p.locator('[data-close="art-dialog"]').click();
  const pendingSuffix='\n238：待現場回覆紙張觸感，保持未儲存。';
  await p.locator('#notes').focus();
  await p.locator('#notes').press('Control+End');
  await p.keyboard.insertText(pendingSuffix);
  await c.offlineReload('#notes');
  c.same('offline reload retains complete pending print note',await p.locator('#notes').inputValue(),job.notes+suffix+pendingSuffix);
  await textExercise(c,'#notes','print-large',async(_report,label)=>{
    const geometry=await c.geometry(['#artwork','#notes','.work-heading','#save']);
    await c.fact(label+'-comparison',geometry);
    c.improvement(label+' preserves original comparison',!c.phone||geometry['#artwork'].visibleHeight>=30,{geometry});
  });
  await c.context.setOffline(false);
  await c.audit('completed-print');
  await menu(p,'#workspace-menu');
  const final=await c.native('#export','completed-print');
  const expected=clone(original),saved={...changed,notes:job.notes+suffix};
  expected.jobs=expected.jobs.map(x=>x.id===job.id?saved:x);
  expected.drafts[job.id]={...saved,notes:job.notes+suffix+pendingSuffix};
  c.same('all print data, original SVGs and unrelated pending work retained',final,expected);
  await c.bounds('completed print');
}

async function frame(c) {
  const p=c.page,original=inputs.frame,target=original.records.find(x=>x.code==='F-0109');
  await p.goto(c.url+'/studies/frame-studio/');
  await p.locator('#records .record').first().waitFor();
  await c.screen('01-first-workspace');
  await p.locator('#data-open').click();
  await p.locator('#import-file').setInputFiles(inputPath('frame'));
  await p.locator('#confirm-action').click();
  await p.waitForFunction(title=>document.querySelector('#title')?.value===title,target.title);
  const imported=await exportFrame(c,'imported-frame');
  const expectedImport=clone(original);expectedImport.exportedAt=imported.exportedAt;
  if(c.phone)expectedImport.settings.selected=null;
  c.same('complete frame workspace imported',imported,expectedImport);
  if(c.phone)await p.locator('[data-id="'+target.id+'"]').click();
  await c.screen('02-complete-selected-work');
  await c.fact('frame-composition',await c.geometry(['.detail-header','#title','.identity','.art-and-quote','.photo-preview','.pricing']));
  c.improvement('title and operations share one work heading',await p.locator('.detail-header #title').count()===1);
  c.check('complete original title remains editable',await p.locator('#title').inputValue()===target.title);
  await p.locator('#photo-preview').click();
  await p.locator('#photo-actual').click();
  await originalDownload(c,'#photo-download',target.photo.data,'frame-original');
  await p.locator('[data-close="photo-dialog"]').click();
  const savedSuffix='\n238：已核對 45.2 × 63.8 cm 原稿，保留簽名與白邊；客戶確認低反光玻璃。';
  await p.locator('#notes').focus();
  await p.locator('#notes').press('Control+End');
  await p.keyboard.insertText(savedSuffix);
  await p.locator('#save-job').click();
  const immediateFeedback=await p.locator('#save-feedback').textContent();
  c.record.observations.push({name:'ordinary Save feedback after click',text:immediateFeedback});
  await p.waitForFunction(()=>document.querySelector('#save-feedback')?.textContent==='已儲存在本機'&&!document.querySelector('#save-job').disabled);
  await p.reload();
  await p.locator('#notes').waitFor();
  c.same('completed Save recovers the complete note',await p.locator('#notes').inputValue(),target.notes+savedSuffix);
  const pendingSuffix='\n238：待客戶到店確認襯紙，此段先保留為草稿。';
  await p.locator('#notes').focus();
  await p.locator('#notes').press('Control+End');
  await p.keyboard.insertText(pendingSuffix);
  await p.waitForFunction(()=>document.querySelector('#save-feedback')?.textContent.includes('草稿已保留'));
  await c.offlineReload('#notes');
  c.same('offline reload recovers the complete pending frame note',await p.locator('#notes').inputValue(),target.notes+savedSuffix+pendingSuffix);
  await c.context.setOffline(false);
  await textExercise(c,'#notes','frame-large',async(report,label)=>{
    const other=target.frame==='wood'?'aluminum':'wood';
    await p.locator('[data-material="'+other+':'+target.glass+'"]').click();
    await p.locator('[data-material="'+target.frame+':'+target.glass+'"]').click();
    const observed=await p.evaluate(observeEnlargedText,label+'-materials-rerender');
    await c.fact(label+'-dynamic-fonts',observed);
    const originals=new Map(report.measurements.map(item=>[item.selector,item]));
    const added=observed.added.filter(item=>item.selector.includes('button')&&item.selector.includes('fieldset'));
    const materialFonts=await p.locator('#material-options').evaluate(el=>[...el.querySelectorAll('button,span,strong')].map(node=>{
      const parts=[];
      for(let current=node;current&&current!==document.documentElement;current=current.parentElement){
        const siblings=[...current.parentElement.children].filter(s=>s.tagName===current.tagName);
        parts.unshift(current.localName+':nth-of-type('+(siblings.indexOf(current)+1)+')');
      }
      const style=getComputedStyle(node);
      return {selector:'html > '+parts.join(' > '),fontSize:parseFloat(style.fontSize),lineHeight:style.lineHeight,appearance:style.appearance};
    }));
    const fontResults=materialFonts.map(item=>{
      const original=originals.get(item.selector);
      return {...item,requested:original?.requested.fontSize,matched:!!original&&Math.abs(item.fontSize-original.requested.fontSize)<.001};
    });
    await c.fact(label+'-current-material-fonts',{helperComplete:observed.complete,disconnected:observed.disconnectedCount,added:added.length,materialFonts:fontResults});
    c.check(label+' dynamic material text retains exact 2x sizes',fontResults.length>0&&fontResults.every(x=>x.matched));
    await p.locator('#save-job').click();
    await p.waitForFunction(()=>document.querySelector('#save-feedback')?.textContent==='已儲存在本機'&&!document.querySelector('#save-job').disabled);
    c.same(label+' Save preserves complete notes',await p.locator('#notes').inputValue(),target.notes+savedSuffix+pendingSuffix);
    await c.fact(label+'-save-geometry',await c.geometry(['#save-job','#notes']));
  });
  await p.reload();
  await p.locator('#notes').waitFor();
  const savedNotes=target.notes+savedSuffix+pendingSuffix;
  c.same('Save at 2x text persists after reload',await p.locator('#notes').inputValue(),savedNotes);
  const lastSuffix='\n238：報價待最後回覆，保持未儲存。';
  await p.locator('#notes').focus();
  await p.locator('#notes').press('Control+End');
  await p.keyboard.insertText(lastSuffix);
  await p.waitForFunction(()=>document.querySelector('#save-feedback')?.textContent.includes('草稿已保留'));
  await c.screen('03-completed-native-edit');
  await c.audit('completed-frame');
  const final=await exportFrame(c,'completed-frame');
  const saved=final.records.find(x=>x.id===target.id),pending=final.drafts.find(x=>x.id===target.id);
  c.same('saved frame retains every original field and media item',omit(saved,['notes','updatedAt']),omit(target,['notes','updatedAt']));
  c.same('saved frame has the complete confirmed note',saved.notes,savedNotes);
  c.same('pending frame has the complete unfinished note',omit(pending,['updatedAt']),omit({...saved,notes:savedNotes+lastSuffix},['updatedAt']));
  c.same('all unrelated saved records retained',final.records.filter(x=>x.id!==target.id),original.records.filter(x=>x.id!==target.id));
  c.same('all unrelated native drafts retained',final.drafts.filter(x=>x.id!==target.id),original.drafts);
  c.same('all record order retained',final.records.map(x=>x.id),original.records.map(x=>x.id));
  c.same('shop and original filters retained',omit(final.settings,['selected']),omit(original.settings,['selected']));
  await c.bounds('completed frame list');
}

try {
  const viewports=[{width:1440,height:960},{width:390,height:844},{width:320,height:568}];
  for(const [product,journey] of [['stillwork',stillwork],['photography',photography],['morrow',morrow],['frame',frame]]) {
    for(const viewport of viewports)for(const variant of ['before','after'])await runCase(product,variant,viewport,journey);
  }
  const failures=cases.filter(item=>!item.completed);
  const findings=cases.flatMap(item=>item.auditFindings.flatMap(audit=>audit.findings.map(finding=>({case:item.id,label:audit.label,...finding}))));
  await json(path.join(outDir,'summary.json'),{
    sourceReview:'ordinary-cold-242',
    completed:cases.filter(item=>item.completed).length,total:cases.length,
    failures:failures.map(item=>({id:item.id,error:item.error})),
    auditFindings:findings,cases
  });
  console.log(JSON.stringify({completed:cases.length-failures.length,total:cases.length,failures:failures.map(x=>x.id),auditFindings:findings.length}));
  process.exitCode=failures.length?2:0;
} finally {
  await browser.close();
  for(const {server} of Object.values(servers))await new Promise(resolve=>server.close(resolve));
  await json(path.join(outDir,'cleanup.json'),{browserClosed:true,serversClosed:true,ports:[25030,25031],contextsClosed:cases.length});
}
