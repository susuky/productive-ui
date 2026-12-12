const {chromium}=require('playwright'),fs=require('fs'),a=require('node:assert/strict');
(async()=>{
 let errors=[];
 const b=await chromium.launch({headless:true});
 const url='file://'+process.cwd()+'/app/index.html';
 const make=async(width=1320,legacy)=>{
  const p=await b.newPage({viewport:{width,height:730},acceptDownloads:true});
  p.setDefaultTimeout(2200);
  p.on('pageerror',e=>{errors.push(e.stack);console.log('pageerror',e.stack)});
  if(legacy!==undefined)await p.addInitScript(v=>localStorage.setItem('content',v),legacy);
  await p.goto(url);await p.waitForTimeout(100);return p;
 };
 const state=async p=>{await p.waitForTimeout(100);return p.evaluate(()=>({
  cursor:plain(editor.getCursor()),pos:plain(position),active:document.querySelector('#chapters [aria-current]')?.innerText,
  marks:workspace().bookmarks,src:editor.getScrollInfo().top,preview:out.scrollTop,
  target:out.querySelector('.located')?.innerText.slice(0,50), error:document.body.scrollWidth-innerWidth
 }))};
 const click=(p,s)=>p.locator(s).click();
 const jump=async(p,n)=>{await p.locator('#chapters .jump').nth(n).click();return await state(p)};
 const name=async(p,v)=>{await p.fill('#name',v);await p.keyboard.press('Enter')};
 const download=async(p,kind)=>{
  await click(p,'#savebutton');
  const promise=p.waitForEvent('download');await click(p,'#saveas-'+kind);const d=await promise;
  return fs.readFileSync(await d.path(),'utf8')
 };
 const input=(p,name,content)=>p.setInputFiles('#fileInput',{name,mimeType:'text/plain',buffer:Buffer.from(content)});
 const p=await make();
 const original=fs.readFileSync('app/handout.md','utf8');
 a.equal(await p.locator('#chapters .jump').count(),7);
 a.equal(await p.evaluate(()=>editor.getValue()),original);
 console.log('sample and chapters OK');
 console.log('jump 6',await jump(p,5));
 await click(p,'#add');await name(p,'Evening 🐦');
 console.log('add',await state(p));
 await click(p,'#readbutton');console.log('reading',await state(p));
 console.log('reading nav first notes',await jump(p,2));
 await click(p,'#bookmarks .jump');console.log('reading bookmark',await state(p));
 await click(p,'#readbutton');console.log('edit',await state(p));
 await click(p,'#bookmarks [aria-label^=Rename]');await name(p,'測試 & <Test>');
 await p.evaluate(()=>editor.replaceRange('# Additional\n\n',{line:0,ch:0}));
 console.log('insert',await state(p));
 await click(p,'#bookmarks .jump');console.log('mark after insert',await state(p));
 await p.keyboard.press('Control+s');
 a.equal(await p.evaluate(()=>localStorage.content),'# Additional\n\n'+original);
 await p.reload();console.log('reload',await state(p));
 const text=await download(p,'markdown');a.equal(text,'# Additional\n\n'+original);
 const html=await download(p,'html');a.ok(html.includes('<h2>Notes</h2>') && html.includes('Léo') && !html.includes('data-source-line'));
 const workspace=await download(p,'workspace');console.log('downloads OK',JSON.parse(workspace).bookmarks);
 const m=await make(320);
 await input(m,'test.workspace.json',workspace);
 console.log('import 320',await state(m));
 await click(m,'#navigator');await m.screenshot({path:'m-bookmark.png'});
 await click(m,'#bookmarks .jump');console.log('mobile go',await state(m));
 await click(m,'#readbutton');console.log('mobile reading',await state(m));
 await click(m,'#nightbutton');await m.screenshot({path:'m-read.png'});
 await click(m,'#navigator');await click(m,'#bookmarks [aria-label^=Remove]');
 a.equal(await m.locator('#bookmarks .jump').count(),0);
 await click(m,'#notice button');a.equal(await m.locator('#bookmarks .jump').count(),1);
 await m.keyboard.press('Escape');
 const old=await make(390,'# My previous note\n\nSaved text');
 a.equal(await old.evaluate(()=>editor.getValue()),'# My previous note\n\nSaved text');
 await old.evaluate(()=>{editor.focus();editor.setSelection({line:2,ch:0},{line:2,ch:5})});
 await old.keyboard.press('Control+b');
 console.log('bold',await old.evaluate(()=>editor.getValue()));
 const mixed='Title\r\n====\r\n\r\n   ## é  ###\n\n~~~~markdown\r\n# not real\r\n~~~~\n\n    # indented\r\n\n## 😀\r\n\r\n';
 await input(old,'layout.md',mixed);
 console.log('mixed',await state(old),await old.locator('#chapters').innerText());
 a.equal(await download(old,'markdown'),mixed);
 await input(old,'bad.workspace.json','{nope');await old.waitForTimeout(100);a.equal(await old.evaluate(()=>sourceText()),mixed);
 const long=Array.from({length:120},(_,n)=>'## Session '+n+'\n\n'+'A long line of text. '.repeat(10)+'\n\n').join('');
 await input(p,'long.md',long);await p.waitForTimeout(150);
 console.log('long 100', await jump(p,99));
 await p.evaluate(()=>editor.setCursor(398,39));await p.waitForTimeout(150);await p.keyboard.press('Alt+b');await name(p,'Deep bookmark');
 console.log('new mark',await state(p));await p.keyboard.press('Alt+r');console.log('alt read',await state(p));
 await p.keyboard.press('Alt+r');console.log('alt edit',await state(p));
 await p.keyboard.press('Alt+n');await p.fill('#find','Session 55');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');
 console.log('search 55',await state(p));
 a.deepEqual(errors,[]);
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
