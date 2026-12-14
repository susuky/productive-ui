module.exports=async ({p,session,log,check,origin,touch,width,height,file,shot,fs,path,root})=>{
  const b=(scope,name)=>scope.getByRole('button',{name,exact:true});
  const row=(page,key)=>page.getByRole('listitem').filter({hasText:key});
  const actions=[];
  const hit=async (control,activate=true)=>{
    const page=control.page();
    await control.waitFor({state:'visible'});
    const label=await control.evaluate(el=>el.id||el.closest('li')?.querySelector('small')?.innerText||el.textContent);
    if(touch){await control.tap();actions.push([label,'tap']);return}
    for(let n=0;n<50;n++){
      if(await control.evaluate(el=>el===document.activeElement)){
        if(activate)await page.keyboard.press('Enter');
        actions.push([label,n,activate?'Enter':'focus']);return;
      }
      await page.keyboard.press('Tab');
    }
    throw Error('Tab unreachable: '+control);
  };
  const fill=async(page,label,value)=>{
    await hit(page.getByLabel(label,{exact:true}),false);
    await page.keyboard.press('Control+a');
    if(value)await page.keyboard.insertText(value); else await page.keyboard.press('Backspace');
  };
  const select=async value=>{
    const ctrl=p.getByLabel('Status',{exact:true});
    if(touch){await ctrl.tap();await ctrl.selectOption(value);await p.keyboard.press('Escape')}
    else{await hit(ctrl,false);await p.keyboard.press('Home');for(let i=0;i<['all','empty','draft','approved'].indexOf(value);i++)await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')}
  };
  const ready=async page=>{await page.goto(origin);await page.getByText('Saved on device',{exact:true}).waitFor()};
  const edit=async (page,key)=>hit(b(row(page,key),'Edit'));
  const dl=async(page,name,f)=>{
    const job=page.waitForEvent('download'); await hit(b(page,name));
    const d=await job; await d.saveAs(file(f));return d.suggestedFilename();
  };
  const pick=async(page,name,f)=>{
    const job=page.waitForEvent('filechooser');await hit(b(page,name));
    const chooser=await job;await chooser.setFiles(f);
  };
  const count=async (page=p)=>page.getByRole('listitem').count();
  const source=JSON.parse(fs.readFileSync(path.join(root,'catalogs/zh-Hant.json')));
  const active=async(page,key)=>row(page,key).innerText();
  const expected={'guide.hello':'午安，{guest}！','card.title':'冬港明信片','tour.progress':'共 {total} 站，目前第 {index} 站'};
  await ready(p);const first=await p.locator('#count').innerText();
  check('catalog and progress',await count()===20&&first.includes('12 of 20'),first);
  await shot('start');
  await select('draft');check('filter',await count()===5);
  await fill(p,'Search','Welcome');check('filter plus search',await count()===1&&(await active(p,'guide.hello')).includes('嗨，{guest}！'));
  await shot('search');
  await edit(p,'guide.hello');await fill(p,'Translation','午安！');await hit(b(p,'Approve'));
  check('placeholder approval blocked',(await p.getByRole('alert').innerText()).includes('{guest}'));
  await shot('placeholder');
  await fill(p,'Translation',expected['guide.hello']);await hit(b(p,'Approve'));
  check('valid approval exits draft list',await count()===0);
  await hit(b(p,'Undo'));check('undo restores original',(await active(p,'guide.hello')).includes('嗨，{guest}！'));
  await hit(b(p,'Redo'));check('redo',await count()===0);
  await fill(p,'Search',''); await select('empty');await edit(p,'card.title');
  await fill(p,'Translation',expected['card.title']);await hit(b(p,'Save draft'));
  await select('draft');check('new draft', (await active(p,'card.title')).includes(expected['card.title']));
  await edit(p,'card.title');await hit(b(p,'Approve'));await edit(p,'tour.progress');await fill(p,'Translation',expected['tour.progress']);
  await shot('progress-editor');await hit(b(p,'Approve'));
  await select('all');await edit(p,'card.title');await hit(b(p,'Clear'));check('clear',(await active(p,'card.title')).includes('empty'));
  await hit(b(p,'Undo'));await edit(p,'guide.title');await fill(p,'Translation','temporary');await hit(b(p,'Cancel'));
  check('cancel without commit',(await active(p,'guide.title')).includes('燈塔館'));
  await p.reload();await p.getByText('Saved on device',{exact:true}).waitFor();await shot('reopened');
  const reopened=await p.locator('#count').innerText();
  check('saved work after reload',reopened.includes('15 of 20')&&(await active(p,'tour.progress')).includes(expected['tour.progress']),reopened);
  const downloaded=[await dl(p,'Save copy','new-catalog.json'),await dl(p,'Language pack','visitor.json')];log('downloaded',downloaded);
  const native=JSON.parse(fs.readFileSync(file('new-catalog.json'))),pack=JSON.parse(fs.readFileSync(file('visitor.json')));
  check('native field retention',native.locale===source.locale&&native.edition===source.edition&&native.project===source.project&&native.entries.length===20&&source.entries.every(old=>{
    const item=native.entries.find(e=>e.key===old.key);
    return item.source===old.source&&item.note===old.note&&item.target===(expected[old.key]||old.target)&&item.status===(expected[old.key]?'approved':old.status);
  }));
  check('language pack',pack.locale===source.locale&&Object.keys(pack.strings).length===20&&native.entries.every(e=>pack.strings[e.key]===(e.status==='approved'?e.target:e.source)));
  const other=await session();await ready(other);await pick(other,'Open catalog',file('new-catalog.json'));
  await other.getByText(expected['guide.hello'],{exact:true}).waitFor();
  await edit(other,'guide.intro');await fill(other,'Translation','港口的三件藏品。');await hit(b(other,'Approve'));
  check('recipient can edit',(await other.locator('#count').innerText()).includes('16 of 20'));
  await pick(other,'Open catalog',path.join(root,'catalogs/fr.json'));
  await other.getByText('Beacon House · fr',{exact:true}).waitFor();
  check('second locale',await count(other)===20&&(await active(other,'guide.hello')).includes('Bienvenue, {guest} !'),await other.locator('#count').innerText());
  const guide=await session();await guide.goto(origin+'/guide/');await guide.getByText('Beacon House',{exact:true}).waitFor();
  await pick(guide,'Language pack',file('visitor.json'));await guide.getByText('燈塔館',{exact:true}).waitFor();
  await fill(guide,'Visitor','Mina');await hit(b(guide,'閱讀故事'));
  const t1=await guide.locator('main').innerText();await shot('guide-1',guide);
  check('visitor fallback and substitution',t1.includes('午安，Mina！')&&t1.includes('The keeper lit this lantern')&&t1.includes('共 3 站，目前第 1 站'));
  await hit(b(guide,'下一件'));await hit(b(guide,'閱讀故事'));
  const t2=await guide.locator('main').innerText();await shot('guide-2',guide);
  check('second exhibit',t2.includes('冬港明信片')&&t2.includes('共 3 站，目前第 2 站')&&t2.includes('紙上的墨與鹽。'));
  await hit(b(guide,'下一件'));const t3=await guide.locator('main').innerText();
  check('end and navigation',t3.includes('黃銅鐘')&&t3.includes('End of tour'));
  await hit(b(guide,'上一件'));check('return',await guide.getByText('冬港明信片',{exact:true}).isVisible());
  fs.writeFileSync(file('guide-readback.json'),JSON.stringify([t1,t2,t3],null,2)+'\n');
  fs.writeFileSync(file('input.json'),JSON.stringify(actions,null,2)+'\n');
};
