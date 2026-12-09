export async function exportNative({page,fs,path,ev,run,name}) {
  const output=path.join(ev,'natives',name+'.zip');
  if(fs.existsSync(output))throw new Error('Preserved output already exists: '+output);
  await page.bringToFront();
  const settings=page.getByRole('dialog',{name:'設定',exact:true});
  if(!await settings.isVisible())await page.getByRole('button',{name:'設定',exact:true}).click();
  await settings.getByRole('button',{name:'匯出工作空間',exact:true}).click();
  const env={...process.env,DISPLAY:':400'};
  let picker=null;
  for(let i=0;i<30&&!picker;i++){
    try{picker=run('xdotool',['search','--onlyvisible','--name','^Warning: this site can see edits you make$'],{env}).trim().split('\n').at(-1);}catch{}
    if(!picker)await new Promise(r=>setTimeout(r,200));
  }
  if(!picker)throw new Error('Native save picker not observed');
  run('xdotool',['windowfocus','--sync',picker],{env});
  run('xdotool',['key','--clearmodifiers','ctrl+a'],{env});
  run('xdotool',['type','--clearmodifiers','--delay','1',output],{env});
  run('xdotool',['key','--clearmodifiers','Return'],{env});
  await page.getByText('已匯出完整工作區',{exact:true}).waitFor({timeout:60000});
  const record={at:new Date().toISOString(),name,path:output,bytes:fs.statSync(output).size,url:page.url(),method:'Native Chromium file save picker, visible window selected and actual Save completed.'};
  fs.writeFileSync(path.join(ev,name+'-export.json'),JSON.stringify(record,null,2));
  if(await settings.isVisible())await settings.getByRole('button',{name:'關閉',exact:true}).click();
  return record;
}
