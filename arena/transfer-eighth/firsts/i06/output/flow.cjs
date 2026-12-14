const {run}=require('./harness.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
run('site', async(context,url)=>{
 const failures=[];
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  if (+process.argv[2] && +process.argv[2]!==w)continue;
  let c=await context(w,h),p=await c.newPage();
  const errors=[], log=(...s)=>console.log(w,...s),phone=w<800, prefix='output/'+w+'-';
  const loc=q=>p.locator(q), text=q=>loc(q).innerText(), shot=async name=>{await p.waitForTimeout(150);await p.screenshot({path:prefix+name+'.png'})};
  const nav=async q=>{
    for(let i=0;i<32;i++){
      if(await p.evaluate(q=>document.activeElement?.matches(q),q))return;
      await p.keyboard.press('Shift+Tab');
    }
    throw Error('keyboard cannot reach '+q+' from '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,120)));
  };
  const hit=async q=>{ if (phone)await loc(q).tap();else{await nav(q);await p.keyboard.press('Enter')} };
  const input=async(q,t)=>{
    if(phone){await loc(q).tap();await loc(q).fill(t)}
    else {await nav(q);await p.keyboard.press('Control+a');await p.keyboard.insertText(t)}
  };
  const write=t=>input('#editor',t);
  const execute=async()=>{if(phone)await hit('#execute');else{await nav('#editor');await p.keyboard.press('Control+Enter')}};
  const properties=async(n,note)=>{
    await input('#name-input',n);
    if(!phone)await p.keyboard.press('Tab');
    await input('#note-input',note);
    if(phone)await hit('#properties .primary');
    else{await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Enter')}
    await loc('#properties').waitFor({state:'hidden'});
    assert.equal(await text('#query-name'),n);
  };
  const move=async n=>{
    if(phone)await hit('#current');
    await hit('#drafts button:nth-child('+n+')');
  };
  const openFile=async(q,f)=>{
    const pending=p.waitForEvent('filechooser');
    if(q)await hit(q);else await p.keyboard.press('Control+o');
    await (await pending).setFiles(f);
  };
  const save=async(q,dst)=>{
    const pending=p.waitForEvent('download');
    await hit(q);
    const d=await pending;
    await d.saveAs(dst);
    log(d.suggestedFilename(),fs.statSync(dst).size);
  };
  const observe=async (route='')=>{
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url+route);
    await loc('#db-name.ready').waitFor();
    await loc('#drafts button').first().waitFor({state:'attached'});
    const info=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.maxTouchPoints]);
    assert.deepEqual(info.slice(0,4),[w,h,w,1]);
    assert.equal(info[4]>0,phone);
    log('CSS viewport, document width, DPR, touch',info);
  };
  const edit=async()=>{if(phone){await hit('#more');await hit('#actions [data-query=edit]')}else await hit('.draft-bar [data-query=edit]')};
  const sql1="SELECT title, paid_twd FROM confirmed_roster ORDER BY title;";
  const sql2="BEGIN;\nUPDATE bookings SET paid_twd = paid_twd + 17 WHERE booking_id = 101;\nCREATE VIEW revised AS SELECT paid_twd FROM bookings WHERE booking_id = 101;\nCOMMIT;";
  const sql3="-- 交接 · Inés' draft\nUPDATE bookings SET paid_twd = 0;\nSELECT '尚未執行' AS state;";
  const note="第一行 Café\nSecond line, “已確認”";
  const newName="Pending – 木刻版畫 • December 2026";
  const verify="SELECT paid_twd, (SELECT count(*) FROM confirmed_roster) AS confirmed FROM revised;";
  try {
    await observe(w===390?'#fixtures/workshop.sql':'');
    if(w!==390){
      if(phone)await hit('#workspace');
      await openFile(phone?'#toolbar label':null,'site/fixtures/workshop.sqlite');
    }
    await loc('#result td').first().waitFor();
    assert.equal(await loc('#result tbody tr').count(),8);
    if(!phone){
      await write("SELECT count(*) FROM confirmed_roster;\nUPDATE bookings SET paid_twd = 0;");
      await p.keyboard.press('Control+Home');await p.keyboard.press('Shift+End');
      log('selection',await p.evaluate(()=>getSelection().toString()));
      await p.keyboard.press('Control+Enter');assert.match(await text('#result'),/11/);
    }
    await write(sql1);await execute();assert.equal(await loc('#result tbody tr').count(),11);
    await hit('#save-query');await properties('Roster',note);
    log('named query, selected execution and view OK');
    if(phone)await hit('#current');
    await hit('#queries [data-query=new]');await properties('Fee correction','Test paid values');
    assert.equal(await text('#editor'),'');
    await write(sql2);await execute();
    assert.match(await text('#status'),/0 rows/);
    await hit('#save-query');await properties('Pending','First note');
    await write(sql3);
    await edit();await properties(newName,note);
    assert.equal(await text('#editor'),sql3);
    log('save as, unrun SQL, rename, note OK');
    if(phone)await hit('#current');
    if(w===390)await shot('chooser');
    await hit('#drafts button:nth-child(2)');
    assert.equal(await text('#editor'),sql2);
    await move(1);assert.equal(await text('#editor'),sql1);
    await write(sql1+'\n-- 未執行');await move(3);assert.equal(await text('#editor'),sql3);
    await hit('#more');await hit('#actions [data-query=remove]');
    assert.equal(await text('#count'),'2');await hit('#undo');
    assert.equal(await text('#editor'),sql3);assert.equal(await text('#count'),'3');
    log('switch and undo OK');
    await p.close();p=await c.newPage();await observe('index.html');
    assert.equal(await text('#query-name'),newName);assert.equal(await text('#editor'),sql3);
    assert.equal(await text('#result'),'');
    await edit();assert.equal(await loc('#note-input').inputValue(),note);
    if(w===320)await shot('form');
    if(phone)await hit('#properties [data-cancel]');else await p.keyboard.press('Escape');
    if(phone)await hit('#show-tables');else await p.keyboard.press('Control+/');
    await hit('#result [data-arg=bookings]');assert.match(await text('#result'),/paid_twd/);
    if(phone)await hit('#workspace');
    await hit('#toolbar a[href="settings.html"]');await loc('#settings').waitFor();
    const width=await p.evaluate(()=>document.documentElement.scrollWidth);
    log('settings width',width);
    await hit('article > p:last-child a');
    await loc('#db-name.ready').waitFor();assert.equal(await text('#editor'),sql3);
    log('schema, close and reopen, settings return OK');
    if(phone)await hit('#more');
    await save(phone?'#actions [data-query=sql]':'.draft-bar [data-query=sql]',prefix+'draft.sql');
    assert.equal(fs.readFileSync(prefix+'draft.sql','utf8'),sql3);
    await hit('#workspace');await save('#export',prefix+'workspace.json');
    const data=JSON.parse(fs.readFileSync(prefix+'workspace.json'));
    assert.equal(data.queries.length,3);assert.equal(data.current,2);assert.equal(data.queries[0].sql,sql1+'\n-- 未執行');
    assert.equal(data.queries[1].sql,sql2);assert.equal(data.queries[2].sql,sql3);assert.equal(data.queries[2].note,note);
    await c.close();c=await context(w,h);p=await c.newPage();await observe();
    await hit('#workspace');
    await openFile('#import',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"wrong":42}')});
    await loc('#import-error').waitFor();log('invalid JSON structure rejected');
    await openFile('#import',prefix+'workspace.json');
    await loc('#manage').waitFor({state:'hidden'});
    assert.equal(await text('#query-name'),newName);assert.equal(await text('#editor'),sql3);
    assert.equal(await text('#result'),'');
    await move(1);assert.equal(await text('#editor'),sql1+'\n-- 未執行');
    await move(2);assert.equal(await text('#editor'),sql2);
    await move(3);await write(verify);await execute();
    log('after import',await text('#result'));
    assert.match(await text('#result'),/917\s+11/);
    await shot('result');
    await p.reload();await loc('#db-name.ready').waitFor();assert.equal(await text('#editor'),verify);
    await execute();assert.match(await text('#result'),/917\s+11/);
    assert.deepEqual(errors,[]);
    log('PASS');
  } catch(e) {
    failures.push(w);log('FAIL',e.stack);
    if(!p.isClosed()){
      log('focused',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,130)));
      log('state',await p.locator('body').innerText());
      await shot('fail-'+process.argv[3]);
    }
  } finally {await c.close()}
 }
 if(failures.length)process.exitCode=1;
});
