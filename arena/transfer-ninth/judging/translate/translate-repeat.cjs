module.exports=async ({p,check,log,origin,touch,fs,file,shot})=>{
  await p.goto(origin);await p.getByText('Saved on device',{exact:true}).waitFor();
  const input=[];
  const operate=async (label,ctrl,activate=true)=>{
    const rect=await ctrl.boundingBox();
    const before=await p.evaluate(()=>({y:scrollY,h:innerHeight}));
    const offset=rect.y<0||rect.y+rect.height>before.h;
    if(touch){
      await ctrl.tap();
      input.push({label,gesture:'tap',outside:offset,scroll:[before.y,await p.evaluate(()=>scrollY)]});
    }else{
      for(let n=0;n<36;n++){
        if(await ctrl.evaluate(e=>document.activeElement===e)){
          if(activate)await p.keyboard.press('Enter');
          input.push({label,tabs:n,enter:activate,outside:offset,scroll:[before.y,await p.evaluate(()=>scrollY)]});return;
        }
        await p.keyboard.press('Tab');
      }
      throw Error(label);
    }
  };
  const ctrl=p.getByRole('combobox');
  await operate('Status',ctrl,false);
  if(touch){await ctrl.selectOption('draft');await p.keyboard.press('Escape')}
  else{await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')}
  check('five drafts',await p.getByRole('listitem').count()===5);
  await shot('drafts');
  for(const key of ['guide.hello','tour.progress','visit.hint']){
    const row=p.getByRole('listitem').filter({hasText:key});
    await operate('edit '+key,row.getByRole('button',{name:'Edit'}));
    await operate('approve '+key,p.getByRole('button',{name:'Approve',exact:true}));
    check('approved '+key,await row.count()===0);
  }
  log('path',input);await shot('reviewed');
  const count=await p.locator('#count').innerText();
  check('preserved progress',count==='2 shown · 15 of 20 approved',count);
  await p.reload();await p.getByText('Saved on device',{exact:true}).waitFor();
  check('open persisted review',await p.locator('#count').innerText()==='20 shown · 15 of 20 approved');
};
