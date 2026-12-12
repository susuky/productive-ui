const fs=require('node:fs');
require('./operate.cjs')(async({id,p,side,touch,dir,act,snap,aria,log,btn,download,keyboard,pause,browser,url,opts})=>{
  const a=side==='A',sheet=touch&&a,search=p.getByRole('searchbox'),note=p.getByRole('textbox',{name:/Notes for/});
  const choose=async(rx)=>{const q=btn(rx); if(await q.getAttribute('aria-expanded')!=='true')await act(q,touch?null:'Enter')};
  const close=async()=>{if(sheet&&await btn(/Back to queue/i).count())await act(btn(/Back to queue/i).first())};
  const status=async(label)=>{let s=await aria();fs.writeFileSync(dir+label+'.txt',s);log.push(label,s.split('\n').filter(l=>/button "(?:\d+ Double|Next|Undo|Return|Close)|position |moved |(of|\/) 7| NG[C] 884.*up"|target.*matched|Showing/i.test(l)).join('\n').slice(0,520))};
  const locate=async t=>{await search.fill(t);await pause()};
  const reload=async()=>{await p.reload();await p.waitForTimeout(450)};
  const dl=btn(/^Download/), up=btn(/^Move .*884.* up/);
  await keyboard();
  const before=await download(dl,'before');
  await locate('Double Cluster');await status('twins');await snap('twins');
  if(!await up.isEnabled()){log.push('disabled under search');await locate('')}
  await act(up,touch?null:'Enter');await status('one-up');await snap('after-move');
  if(!touch){log.push('after Enter focus',await p.evaluate(()=>document.activeElement.getAttribute('aria-label')))}
  if(await up.count()===0){await close();await locate('')}
  for(let i=1;i<4&&await up.isEnabled();i++)await act(up,touch?null:'Enter');
  await status('moved');
  await choose(/^\d+ Double Cluster .*884/);
  const text='Amber pair at centre\nSecond look at 21:30';
  await note.fill(text);await pause();await act(btn(/^(Mark observed|Observed)/i),touch?null:'Space');await status('observed');await snap('observed');
  await close();await locate('NGC 869');await choose(/^\d+ Double Cluster .*869/);
  await act(btn(/^Skip/),touch?null:'Enter');await status('skip');await close();
  const out=await download(dl,'filtered');
  log.push('download',Object.keys(out),JSON.stringify(out).slice(0,730));
  await reload();await status('reload');await snap('reload');
  await locate('NGC 884');await choose(/^\d+ Double Cluster .*884/);log.push('saved notes',await note.inputValue());
  await act(btn(/^(Undo|Return to planned)/i),touch?null:'Enter');await status('restored-observation');await close();
  await locate('NGC 869');await choose(/^\d+ Double Cluster .*869/);
  await act(btn(/^(Undo|Return to planned)/i),touch?null:'Enter');await status('restored-skip');await close();
  await locate('');await snap('restored');await download(dl,'restored');
  const alt=await browser.newContext({viewport:touch?{width:1440,height:900}:{width:320,height:480},isMobile:!touch,hasTouch:!touch,acceptDownloads:true});
  try {
    const q=await alt.newPage();q.setDefaultTimeout(3200);q.on('dialog',d=>d.accept());await q.goto(url);await q.waitForTimeout(400);
    const hit=async t=>{if(touch)await t.click();else await t.tap()};
    const [fc]=await Promise.all([q.waitForEvent('filechooser'),hit(q.getByRole('button',{name:/^Open/}))]);await fc.setFiles(dir+'filtered.json');await q.waitForTimeout(450);
    const rb=q.getByRole('button',{name:/^Replace|^Load|^Import|^Confirm|^Open this|^Open night$|^Continue/i});await q.screenshot({path:dir+"confirm.png"});if(await rb.count())await hit(rb.first());await q.waitForTimeout(420);
    await q.screenshot({path:dir+'reopened.png'});fs.writeFileSync(dir+'reopened.txt',await q.locator('body').ariaSnapshot());
    const [redl]=await Promise.all([q.waitForEvent('download'),hit(q.getByRole('button',{name:/^Download/}))]);await redl.saveAs(dir+'reopened.json');
    const copy=JSON.parse(fs.readFileSync(dir+'reopened.json'));log.push('reopen matches',require('node:util').isDeepStrictEqual(out,copy))
  }finally{await alt.close()}
})
