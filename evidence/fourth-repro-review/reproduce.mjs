// Run from the repository root with Node. Optional arguments: bakery, toast, court, trail.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve,extname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

const out=fileURLToPath(new URL('.',import.meta.url));
const fixtures='arena/fourth-cohort';
const json=async file=>JSON.parse(await readFile(file,'utf8'));
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'});
const tidy=s=>s.replace(/\s+/g,' ').trim();
const text=async loc=>tidy(await loc.innerText());
const desktop={width:1440,height:900},phone={width:320,height:480};
async function capture(page,control,file,expected){
  const wait=page.waitForEvent('download');
  await (page.viewportSize().width===320?control.tap():control.click());
  const path=join(out,file);
  await (await wait).saveAs(path);
  if(expected)assert.deepEqual(await json(path),expected,file);
  return path;
}
async function openFile(p,name,file){
  const chooser=p.waitForEvent('filechooser');
  await (p.viewportSize().width===320?button(p,name).tap():button(p,name).click());
  await (await chooser).setFiles(file);
}
async function run(id,source,work){
  const app=resolve('docs/arena/candidates',source);
  const starter=resolve(fixtures,'bakery-pickup');
  const types={'.html':'text/html','.css':'text/css','.json':'application/json','.js':'text/javascript','.svg':'image/svg+xml'};
  const server=createServer(async(req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname;
    const local=path.startsWith('/starter/')?join(starter,path.slice(9)):join(app,path);
    try{const bytes=await readFile(local);res.writeHead(200,{'Content-Type':types[extname(local)]});res.end(bytes)}
    catch{res.writeHead(404);res.end()}
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  const origin='http://127.0.0.1:'+server.address().port;
  const report={source,chrome:browser.version(),observations:[]};
  const note=(step,values)=>report.observations.push({step,...values});
  const contexts=[];
  async function visit(viewport=desktop,start=false){
    const c=await browser.newContext({viewport,hasTouch:viewport===phone,reducedMotion:'reduce'});
    contexts.push(c);
    await c.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    const p=await c.newPage();p.setDefaultTimeout(4500);
    await p.goto(origin+(start?'/starter':'')+'/index.html');
    return p;
  }
  try{
    await work(visit,note,origin+'/index.html');
    await writeFile(join(out,id+'.json'),JSON.stringify(report,null,2)+'\n');
    console.log(id,JSON.stringify(report.observations));
  }finally{
    for(const c of contexts)await c.close();
    await new Promise(done=>server.close(done));
  }
}

async function bakery(visit,note,url){
  const p=await visit(desktop,true);
  const batch=await json(join(fixtures,'bakery-pickup/orders.json'));
  const order=id=>batch.orders.find(x=>x.id==='CR-'+id);
  const whole=id=>order(id).lines.forEach(l=>l.collected=l.ordered);
  const buns=order(103).lines[0];
  const download=(q,name)=>capture(q,button(q,'Download all orders'),name+'.json',batch);
  const totals=async(q,step)=>{
    const numbers=(await q.locator('#totals strong').allInnerTexts()).map(Number);
    const expected=batch.products.map(({sku})=>batch.orders.flatMap(o=>o.lines).reduce((n,l)=>n+(l.sku===sku?l.ordered-l.collected:0),0));
    assert.deepEqual(numbers,expected,step);
    return numbers;
  };
  const lines=q=>q.locator('#detail article .lines li');
  async function check(q,step){
    const detail=await text(q.locator('#detail article .who'));
    assert.match(detail,/Alex Chen.*CR-103.*08:15/);
    const shown=await lines(q).locator('.lineInfo p').allInnerTexts();
    assert.deepEqual(shown,order(103).lines.map(l=>l.collected+' of '+l.ordered+' collected'));
    const overflow=await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.equal(overflow,0);
    note(step,{detail,shown,totals:await totals(q,step),overflow});
  }
  const search=p.getByRole('searchbox'),filter=p.getByRole('combobox');
  const pick=q=>button(q,'Pick up Cardamom bun on CR-103');
  const field=q=>q.getByRole('textbox',{name:'Quantity to pick up now for Cardamom bun on CR-103'});
  const edit=()=>button(p,'Edit ordered quantity for Cardamom bun on CR-103').click();
  async function result(step,expected){
    const rows=(await p.locator('#orders button.row').allInnerTexts()).map(tidy);
    assert.deepEqual(rows.map(s=>s.match(/CR-\d+/)[0]),expected);
    if(!expected.length)assert.match(await text(p.locator('#orders')),/No matching orders/);
    note(step,{rows,totals:await totals(p,step)});
  }
  await search.fill('CR-102');await filter.selectOption('outstanding');
  await button(p,'Collect CR-102').click();whole(102);
  await p.reload();await download(p,'starter');
  await p.goto(url);
  await result('Upgraded starter',['CR-101','CR-102','CR-103','CR-104','CR-105','CR-106']);
  await search.fill('Alex Chen');
  await result('Alex Chen',['CR-103','CR-105']);
  await filter.selectOption('collected');await result('Alex Chen collected',[]);
  await filter.selectOption('outstanding');await result('Alex Chen outstanding',['CR-103','CR-105']);
  await search.fill('CR-103');await result('By ID',['CR-103']);
  await search.fill('');await filter.selectOption('all');
  await field(p).fill('2');await p.keyboard.press('Tab');
  assert.ok(await pick(p).evaluate(b=>document.activeElement===b));
  note('Tab after entering 2',{focused:await pick(p).getAttribute('aria-label'),draft:await field(p).inputValue()});
  await download(p,'draft');await check(p,'Draft only');
  await pick(p).click();buns.collected=2;
  await download(p,'submitted');await check(p,'Submitted');
  await filter.selectOption('outstanding');await search.fill('CR-103');await result('Still outstanding',['CR-103']);
  await filter.selectOption('collected');
  await result('CR-103 has not finished',[]);
  const ids=async loc=>[...new Set((await loc.innerText()).match(/\bCR-10[1-6]\b/g)||[])];
  note('Empty filtered list and persistent undo ID',{bodyIds:await ids(p.locator('body')),listIds:await ids(p.locator('#orders')),undo:await text(p.locator('#undo')),message:await text(p.locator('#orders'))});
  await search.fill('');await filter.selectOption('all');
  await p.locator('#orders button').filter({hasText:'CR-103'}).click();
  for(const value of ['1.5','3']){
    await field(p).fill(value);await pick(p).click();
    const error=await text(lines(p).first().getByRole('alert'));
    assert.match(error,/whole number.*2 left/);note('Refused pickup '+value,{error});
    await check(p,'After refusal '+value);
  }
  await field(p).fill('1');await pick(p).click();buns.collected=3;
  await p.reload();await check(p,'Second pickup, reloaded');
  await button(p,/^Undo pickup/).click();buns.collected=2;
  await check(p,'Undo last pickup');
  await edit();
  const ordered=p.getByRole('textbox',{name:'Quantity ordered',exact:true});
  await ordered.fill('1');await button(p,'Save quantity').click();
  const error=await text(p.getByRole('dialog').getByRole('alert'));
  assert.match(error,/at least 2/);note('Refused order of 1',{error});
  await button(p,'Cancel').click();await check(p,'After refused order');
  await edit();await ordered.fill('5');await button(p,'Save quantity').click();buns.ordered=5;
  await check(p,'Corrected');
  await p.locator('#orders button').filter({hasText:'CR-106'}).click();
  await button(p,/Collect all remaining for CR-106/).click();whole(106);
  await p.reload();await filter.selectOption('collected');
  await result('Whole, reloaded',['CR-101','CR-102','CR-106']);
  await search.fill('CR-106');await result('Filtered download',['CR-106']);
  const saved=await download(p,'orders');
  const q=await visit(phone);
  await button(q,'Download all orders').waitFor();
  await q.locator('#orders .row').first().waitFor();
  await openFile(q,'Open JSON orders file',saved);
  await q.getByText('Opened 6 orders.').waitFor();await q.reload();
  await q.locator('#orders button').filter({hasText:'CR-103'}).tap();
  await check(q,'Imported and reloaded on 320 × 480');
  await field(q).tap();await q.keyboard.insertText('3');
  await pick(q).tap();buns.collected=5;
  await check(q,'Three more buns, rye outstanding');await download(q,'continued');
}
async function toast(visit,note){
  const p=await visit(phone);
  const data=await json(join(fixtures,'bakery-pickup/orders.json'));
  await button(p,'Pick up Cardamom bun for CR-103').tap();
  await p.getByRole('spinbutton').fill('2');await button(p,'Pick up').tap();
  data.orders[2].lines[0].collected=2;
  await capture(p,button(p,'Download all orders'),'toast-orders.json',data);
  await p.getByRole('article',{name:/CR-103/}).scrollIntoViewIfNeeded();
  const toast=p.locator('#toast');
  const message=await text(toast),box=await toast.boundingBox();
  const next=await p.getByRole('article',{name:/CR-104/}).boundingBox();
  note('After download at 320 × 480',{message,box,next});
  await toast.waitFor({state:'hidden',timeout:5000});
  note('Auto-dismissed without input',{message:await text(toast),totals:await p.locator('#totals strong').allInnerTexts()});
  await p.screenshot({path:join(out,'settled.png')});
}

async function court(visit,note){
  const p=await visit(),match=await json(join(fixtures,'court-score/match.json'));
  const click=async(q,loc)=>q===p?loc.click():loc.tap();
  async function play(q,winners){
    for(const id of winners){
      await click(q,q.locator('.player.'+id.toLowerCase()+' .point'));
      match.points.push(id);
    }
  }
  async function undo(q){
    await click(q,button(q,/Undo point/));
    match.points.pop();
  }
  async function board(q,step,n,points,games,serves,history,winner=null){
    await q.locator('#game').waitFor();
    const cards=q.locator('.player');
    const names=await cards.locator('bdi:visible').allInnerTexts();
    assert.deepEqual(names,match.players.map(x=>x.name));
    const actual={
      game:await text(q.locator('#game:visible')),
      points:(await cards.locator('.score:visible').allInnerTexts()).map(Number),
      games:(await cards.locator('.games:visible').allInnerTexts()).map(v=>parseInt(v)),
      serves:(await cards.filter({has:q.locator('.marker:visible',{hasText:'Serving'})}).locator('bdi').allInnerTexts())[0]??null,
      history:await q.locator('#history li:visible').evaluateAll(rows=>rows.map(row=>[row.firstElementChild.innerText,row.lastElementChild.innerText.replace(/\s/g,'')])),
      winner:(await cards.filter({has:q.locator('.action:visible',{hasText:/winner/i})}).locator('bdi').allInnerTexts())[0]??null
    };
    const player=letter=>letter?match.players[letter==='A'?0:1].name:null;
    assert.deepEqual(actual,{game:'Game '+n,points,games,serves:player(serves),history:history.map((pair,i)=>['Game '+(i+1),pair]),winner:player(winner)},step);
    assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
    note(step,{names,...actual});
  }
  assert.equal(await text(p.locator('#table:visible')),'Table 3');
  await board(p,'Opening',1,[0,0],[0,0],'B',[]);
  await play(p,'BA'.repeat(10));
  await board(p,'Deuce',1,[10,10],[0,0],'B',[]);
  await play(p,'ABB');await board(p,'Game point',1,[11,12],[0,0],'A',[]);
  await play(p,'B');
  await button(p,/Edit name for Léo/).click();
  match.players[1].name='Léo Martín';
  await p.getByLabel(/Player B/).fill(match.players[1].name);await button(p,'Save names').click();
  await p.reload();await board(p,'B renamed',2,[0,0],[0,1],'A',['11–13']);
  await undo(p);await board(p,'Undo last rally of first game',1,[11,12],[0,0],'A',[]);
  await play(p,'BABAAAB');await board(p,'Handoff',2,[4,2],[0,1],'B',['11–13']);
  const file=await capture(p,button(p,'Download JSON'),'rallies.json',match);
  const q=await visit(phone);
  await openFile(q,'Open match from JSON',file);
  await q.getByText('Léo Martín',{exact:true}).waitFor();await q.reload();
  await board(q,'Fresh 320 × 480 after reload',2,[4,2],[0,1],'B',['11–13']);
  await undo(q);await board(q,'Receiving client undo',2,[4,1],[0,1],'A',['11–13']);
  await play(q,'ABB'+'BA'.repeat(6));await board(q,'Decider',3,[0,0],[1,1],'B',['11–13','11–9']);
  await play(q,'B'.repeat(11));
  await board(q,'B wins',3,[0,11],[1,2],null,['11–13','11–9','0–11'],'B');
  assert.equal(await q.locator('.point:disabled').count(),2);
  await q.reload();await undo(q);
  await board(q,'Reopened final',3,[0,10],[1,1],'A',['11–13','11–9']);
  await play(q,'B');
  await capture(q,button(q,'Download JSON'),'final.json',match);
}

async function trail(visit,note){
  const p=await visit(),control='evidence/fourth-fixture-controls/trail-signs';
  const {stops}=await json(join(fixtures,'trail-signs/upstream/signs.json'));
  const {trial}=await json(join(control,'outcomes.json'));
  const reader=await browser.newPage({offline:true});
  const recipient=await browser.newPage({offline:true,viewport:desktop});
  async function scan(bytes,mode='png'){
    return reader.evaluate(async({src,mode})=>{
      const img=new Image();img.src=src;await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=mode==='svg'?612:img.naturalWidth;
      canvas.height=mode==='svg'?612:img.naturalHeight;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const parts=mode==='print'?2:1,w=Math.floor(canvas.width/parts),h=Math.floor(canvas.height/parts);
      const outputs=[];
      for(let y=0;y<parts*h;y+=h)for(let x=0;x<parts*w;x+=w){
        const code=jsQR(ctx.getImageData(x,y,w,h).data,w,h);
        if(!code)throw Error('No readable QR at '+[x,y,w,h]);
        const dot=code.location.topLeftFinderPattern;
        const color=(x,y)=>[...ctx.getImageData(x,y,1,1).data].slice(0,3);
        outputs.push({payload:code.data,x,y,w,h,ink:color(x+dot.x,y+dot.y),paper:color(x,y)});
      }
      return outputs;
    },{mode,src:'data:image/'+(mode==='svg'?'svg+xml':'png')+';base64,'+bytes.toString('base64')});
  }
  async function verify(q,step){
    const cards=q.locator('article:visible');
    await cards.first().waitFor();
    assert.equal(await cards.count(),4);
    const readings=[];
    for(const [i,s] of stops.entries()){
      const card=cards.nth(i);
      const id=(await text(card.locator('.id:visible, strong:visible'))).split(' ').at(-1);
      const caption=await card.locator('h2:visible').innerText();
      const [{payload}]=await scan(await card.locator('.code svg:visible').screenshot());
      assert.deepEqual({id,caption,payload},s,step);
      readings.push({id,caption,payload});
    }
    note(step,{readings});
  }
  const edit=id=>button(p,new RegExp('^Edit '+id)).click();
  const save=()=>button(p,'Save changes').click();
  const cancel=()=>button(p,'Cancel').click();
  const caption=p.getByLabel('Caption',{exact:true}),content=p.getByLabel(/QR content/);
  try{
    await reader.addScriptTag({path:join(control,'jsqr/jsQR.js')});
    await verify(p,'Original rendered cards');
    await edit('T02');await caption.fill(trial.cancel.caption);await content.fill(trial.cancel.payload);await cancel();
    await verify(p,'Cancelled T02');
    await edit('T03');
    const revision={id:'T03',caption:'Loutre · Ouest',payload:'L’étang au crépuscule.\nÉcoutez les grenouilles !'};
    await caption.fill(revision.caption);await content.fill(revision.payload);await save();stops[2]=revision;
    await verify(p,'Saved multiline note');
    for(const key of ['payload','caption']){
      await edit('T03');await (key==='caption'?caption:content).fill('');await save();
      const reason=await text(p.locator('#'+key+'-error:visible'));
      assert.match(reason,key==='caption'?/caption/:/link or field note/);
      note('Empty '+key,{reason});await cancel();
    }
    await p.reload();await verify(p,'Reload after both refusals');
    const html=await capture(p,button(p,'Download HTML'),'signs.html');
    const url=pathToFileURL(html).href;
    await recipient.route('**/*',r=>r.request().url()===url?r.continue():r.abort());
    await recipient.goto(url);await verify(recipient,'Standalone HTML offline');
    const pdf=await recipient.pdf({format:'A4',preferCSSPageSize:true,printBackground:true,scale:1,displayHeaderFooter:false});
    const render=(program,args)=>execFileSync(program,args,{input:pdf,maxBuffer:8*1024*1024});
    const info=render('pdfinfo',['-']).toString();
    assert.match(info,/Pages:\s+1\b/);assert.match(info,/Page size:.*A4/);
    const quadrants=await scan(render('pdftoppm',['-r','120','-png','-singlefile','-']),'print');
    for(const [i,{x,y,w,h,payload}] of quadrants.entries()){
      const {id,caption}=stops[i];
      const label=tidy(render('pdftotext',['-r','120','-x',String(x),'-y',String(y),'-W',String(w),'-H',String(h),'-layout','-','-']).toString());
      assert.ok(label.includes(id)&&label.includes(caption),label);
      assert.equal(payload,stops[i].payload);note('Print A4, quadrant '+(i+1),{x,y,w,h,label,payload});
    }
    await button(p,'Single code').click();await p.locator('#text-input').fill(trial.single);
    const stats=()=>text(p.locator('#statistics-output:visible'));
    const [live]=await scan(await p.locator('#qrcode-canvas').screenshot());
    assert.equal(live.payload,trial.single);
    const single=async(file,size,ink,paper)=>{
      const path=await capture(p,p.locator('#download'),file);
      const bytes=await readFile(path),vector=file.endsWith('svg');
      if(vector){assert.match(bytes.toString(),/viewBox="0 0 51 51"/);assert.match(bytes.toString(),/<path/)}
      const [result]=await scan(bytes,vector?'svg':'png');
      assert.deepEqual(result,{payload:trial.single,x:0,y:0,w:size,h:size,ink,paper});
      note(file,{stats:await stats(),...result});
    };
    assert.match(await stats(),/version = 3, mask pattern = 2, character count = 41.*level M, data bits = 340/);
    await single('default.png',296,[0,0,0],[255,255,255]);
    await p.getByLabel('High',{exact:true}).check();await p.getByLabel(/Boost ECC/).uncheck();
    for(const [id,value] of Object.entries({'version-min':6,'version-max':6,mask:3,border:5,scale:6,'light-color':'#F7FFFE','dark-color':'#17334D'}))
      await p.locator('#'+id+'-input').fill(String(value));
    assert.match(await stats(),/version = 6, mask pattern = 3, character count = 41.*level H, data bits = 340/);
    await single('expert.png',306,[23,51,77],[247,255,254]);
    await p.getByLabel('Vector (SVG)').check();await single('expert.svg',612,[23,51,77],[247,255,254]);
    await button(p,'Trail signs').click();await verify(p,'After single-generator experiment');
  }finally{await reader.close();await recipient.close()}
}

const browser=await chromium.launch({channel:'chrome',headless:true});
const selected=process.argv.slice(2);
try{
  for(const [name,source,work] of [
    ['bakery','bakery-pickup-candidate-3',bakery],
    ['toast','bakery-pickup-frontend-design-2',toast],
    ['court','court-score-candidate-2',court],
    ['trail','trail-signs-candidate-2/upstream',trail]
  ])if(!selected.length||selected.includes(name))await run(name,source,work);
}finally{await browser.close()}
