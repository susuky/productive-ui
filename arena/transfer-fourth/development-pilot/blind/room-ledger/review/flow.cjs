const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),url=require('node:url'),{isDeepStrictEqual:eq}=require('node:util');
const fixture='input/samples/evening-shift.json',load=f=>JSON.parse(fs.readFileSync(f,'utf8')),base=load(fixture),[desk,...phones]=load('state.json').viewports,key='room-ledger/v1',lounge='f3-lounge',room='f3-306';
const changedText='補杯子，剩 3 個\n窗邊 🌿',doneText='已補杯子',roomText='門窗正常';
function set(obj,id,status,note){const v=structuredClone(obj),r=v.rooms.find(r=>r.id===id);v.undo={id,status:r.status,note:r.note};v.selectedId=id;Object.assign(r,{status,note});return v}
function undo(obj){const v=structuredClone(obj);Object.assign(v.rooms.find(r=>r.id===v.undo.id),v.undo);v.selectedId=v.undo.id;v.undo=null;return v}
const changed=set(base,lounge,'待修',changedText),back=undo(changed),done=set(back,lounge,'完成',doneText),both=set(done,room,'完成',roomText);
const out=process.argv[2]||'review/flow';fs.mkdirSync(out,{recursive:true});
const main=async (browser,name)=>{
 const dir=out+'/'+name;fs.mkdirSync(dir,{recursive:true});const record=dir+'/events.jsonl',summary=[];fs.writeFileSync(record,'');
 let ctx,p,mobile,stage,step,txt,button,combo,head,which,geometry,session=0;
 const log=(event,rest)=>fs.appendFileSync(record,JSON.stringify({stage,step,event,...rest})+'\n');
 const score=(check,actual,expected)=>{const pass=eq(actual,expected);log('compare',{check,pass,actual,expected});summary.push({stage,step,check,pass});if(!pass)console.log(name,stage,step,check,'FAIL',JSON.stringify(actual).slice(0,160))};
 const save=(what,data)=>fs.writeFileSync(dir+'/'+what,JSON.stringify(data,null,2)+'\n');
 const start=async (mark,[width,height],app=name,seed=false)=>{
  if(ctx)await ctx.close();stage=mark;mobile=width<500;
  ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,offline:true,acceptDownloads:true,locale:'zh-TW'});
  p=await ctx.newPage();p.setDefaultTimeout(2800);
  p.on('dialog',async d=>{log('dialog-accept',{text:d.message()});await d.accept()});p.on('pageerror',e=>log('pageerror',{text:e.message}));
  if(seed)await p.addInitScript(([k,v])=>{if(location.protocol==='file:'&&!localStorage.getItem(k))localStorage.setItem(k,v)},[key,JSON.stringify(base)]);
  txt=p.getByRole('textbox',{name:'備註'});button=s=>p.getByRole('button',{name:s,exact:typeof s==='string'});combo=s=>p.getByRole('combobox',{name:s,exact:true});head=p.getByRole('heading',{level:2}).first();
  which=async()=>app==='input'?await combo('巡檢狀態').inputValue():await p.getByRole('radio',{checked:true}).evaluate(e=>e.value);
  log('fresh',{order:++session,app,width,height,mobile,seed});
  await p.goto(url.pathToFileURL(path.resolve(app,'index.html')).href);
  await p.waitForTimeout(120);
 };
 const screen=async label=>{const dest=dir+'/'+stage+'-'+label;await p.screenshot({path:dest+'.png'});fs.writeFileSync(dest+'.txt',await p.locator('body').ariaSnapshot());log('snapshot',{label})};
 const state=async()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const panel=async()=>({head:(await head.innerText()).replace(/\s+/g,' '),status:await which(),note:await txt.inputValue(),floor:await combo('樓層').inputValue(),filter:await combo('狀態').inputValue(),undo:await button(/^復原/).isEnabled()});
 const expectPanel=async (label,obj)=>{const r=obj.rooms.find(r=>r.id===obj.selectedId);score(label,await panel(),{head:r.floor+' '+r.name,status:r.status,note:r.note,floor:obj.filters.floor,filter:obj.filters.status,undo:!!obj.undo})};
 const box=async loc=>loc.evaluate(el=>{const b=el.getBoundingClientRect(),x=Math.floor(b.left+b.width*.5),y=Math.floor(b.top+b.height*.5),hit=document.elementFromPoint(x,y),st=getComputedStyle(el);return {x,y,w:b.width,h:b.height,top:b.top,bottom:b.bottom,full:b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,hit:el===hit||el.contains(hit),scrollY,internal:el.scrollTop,view:el.clientHeight,content:el.scrollHeight,line:st.lineHeight,focused:el===document.activeElement}});
 const touch=async (loc,target,wait=45)=>{const before=await box(loc);log('target',{target,before,via:mobile?'touchscreen.tap':'mouse.click'});if(mobile)await p.touchscreen.tap(before.x,before.y);else await p.mouse.click(before.x,before.y);await p.waitForTimeout(wait);log('result',{target,scrollY:await p.evaluate(()=>scrollY),head:await head.innerText(),note:await txt.inputValue(),focused:await txt.evaluate(el=>el===document.activeElement)})};
 const press=async key=>{await p.keyboard.press(key);log('key',{key})};
 const selectRoom=async (floor,r)=>touch(button(new RegExp('^選取 '+floor+' '+r)),'選取 '+floor+' '+r,120);
 const op=async s=>touch(button(s),s,110);
 const restore=async()=>touch(button(/^復原/),'復原',140);
 const status=s=>p.getByRole(name==='P02'?'radiogroup':'group',{name:'巡檢狀態'}).getByText(s,{exact:true});
 const choose=async s=>{await touch(status(s),s);score('hit-status '+s,await which(),s)};
 const intake=async file=>{
  const chooser=p.waitForEvent('filechooser');await op('匯入');await (await chooser).setFiles(file);await p.waitForTimeout(360);log('import',{file,visible:await panel()})
 };
 const exportFile=async (label,expected)=>{
  const event=p.waitForEvent('download');await op('匯出');const d=await event,file=dir+'/'+stage+'-'+label+'.json';await d.saveAs(file);log('native-download',{file,suggested:d.suggestedFilename(),failure:await d.failure()});score('native-'+label,load(file),expected);return file
 };
 const edit=async (text,label)=>{
  const original=await txt.inputValue();
  await touch(txt,'備註 '+label,0);
  const cursor=await txt.evaluate(el=>[el.selectionStart,el.selectionEnd,el===document.activeElement]);
  await p.keyboard.press('x');const first=await txt.inputValue(),expected=original.slice(0,cursor[0])+'x'+original.slice(cursor[1]);
  log('first-key',{label,cursor,original,first,expected});score('first-key '+label,[cursor[2],first],[true,expected]);
  if(first!==expected){log('retry',{label});await touch(txt,'second attempt')};
  await press('Control+a');
  for(const [i,line] of text.split('\n').entries()){if(i)await press('Enter');await p.keyboard.type(line);}
  score('typed '+label,await txt.inputValue(),text);
 };
 const setFilter=async (s,option)=>{const loc=combo(s);log('filter-start',{s,option,before:await box(loc)});await loc.selectOption({label:option});await p.waitForTimeout(90);log('filter-end',{s,option,value:await loc.inputValue(),panel:await panel()})};
 const visibility=async (label)=>{let r={head:await box(head),status:await box(status(await which())),note:await box(txt),save:await box(button('儲存')),prev:await box(button('上一間')),next:await box(button('下一間')),undo:await box(button(/^復原/))};log('geometry',{label,...r});score('view '+label,Object.values(r).every(o=>o.full&&o.hit)&&r.note.internal===0&&r.note.content<=r.note.view,true)};
 try{
  step=1;await start('01-upgrade',desk,name,true);await screen('loaded');await expectPanel('upgrade',base);score('existing-work',await state(),base);await exportFile('warm',base);
  step=2;await start('02-import',desk);await intake(fixture);await exportFile('immediate',base);await expectPanel('import',base);
  step=3;await restore();const restored=await state();score('restore-303-rooms',restored.rooms,undo(base).rooms);await screen('after-undo-303');await intake(fixture);score('reimport',await state(),base);
  step=4;await setFilter('樓層','2F');await setFilter('狀態','待修');
  const list=async()=>p.getByRole('button',{name:/^選取/}).allTextContents().then(rows=>rows.map(s=>s.trim().split(/待修|待檢|完成/)[0].trim().replace(/^\dF\s*/,'')));
  score('2F-filter',await list(),['203','交誼廳']);score('unchanged-2F', (await state()).rooms,base.rooms);await screen('2F-repair');
  step=5;await selectRoom('2F','交誼廳');await expectPanel('2F lounge',{...base,filters:{floor:'2F',status:'待修'},selectedId:'f2-lounge'});await screen('2F-lounge');
  step=4;await setFilter('樓層','3F');await setFilter('狀態','待檢');score('3F-filter',await list(),['301','306','交誼廳']);score('unchanged-3F',(await state()).rooms,base.rooms);await screen('3F-pending');
  step=5;await selectRoom('3F','交誼廳');await expectPanel('3F lounge',{...base,filters:{floor:'3F',status:'待檢'}});await screen('3F-lounge');
  step=6;await setFilter('狀態','全部狀態');await selectRoom('3F','交誼廳');await choose('待修');await edit(changedText,'desk');await op('儲存');score('save-one',await state(),changed);await screen('saved');
  step=7;await restore();await expectPanel('undo edit',back);score('undo-to-original',await state(),back);await screen('undo');await choose('待修');await edit(changedText,'desk-again');await op('儲存');
  await p.close();p=await ctx.newPage();txt=p.getByRole('textbox',{name:'備註'});head=p.getByRole('heading',{level:2}).first();p.setDefaultTimeout(2800);await p.goto(url.pathToFileURL(path.resolve(name,'index.html')).href);await p.waitForTimeout(220);await screen('reopen');score('reopen',await state(),changed);await expectPanel('reopen panel',changed);await visibility('desktop');
  step=8;const work=await exportFile('changed',changed);await restore();score('undo-on-reopen',await state(),back);
  step=9;await start('09-original',desk,'input');await intake(work);await screen('received');await expectPanel('original input',changed);score('original input state',await state(),changed);await restore();await screen('undo');score('original undo',await state(),back);await expectPanel('original undo panel',back);await exportFile('original-undo',back);
  const receipts=[];
  for(const size of phones){
   const id=size.join('x');step=10;await start('10-phone-'+id,size);await intake(work);await screen('first');await expectPanel('phone intake',changed);await visibility('received');score('received-data',await state(),changed);
   step=11;await restore();await screen('undo');await expectPanel('phone undo',back);score('phone undo state',await state(),back);
   await choose('完成');await edit(doneText,'phone-lounge');await op('儲存');await screen('lounge');score('completed-lounge',await state(),done);await expectPanel('saved-lounge',done);
   await op('上一間');await expectPanel('opened 306',{...done,selectedId:room});await choose('完成');await edit(roomText,'phone-306');await op('儲存');await screen('306');await visibility('saved 306');await expectPanel('saved-306',both);score('completed-306',await state(),both);
   await op('下一間');await expectPanel('forward lounge',{...both,selectedId:lounge});await op('上一間');await expectPanel('back 306',both);await screen('roundtrip');receipts.push([id,await exportFile('to-desktop',both)]);
  }
  for(const [id,file] of receipts){step=12;await start('12-desktop-'+id,desk);await intake(file);await screen('received');score('desktop received',await state(),both);await expectPanel('received-306',both);await visibility('desktop-return');await restore();await screen('undo');score('desktop undo 306',await state(),undo(both));await expectPanel('after undo',undo(both));await exportFile('undo',undo(both));}
 }catch(e){console.error(name,stage,step,e.message);log('exception',{message:e.stack});try{await screen('exception')}catch{};process.exitCode=1}finally{save('checks-log.json',summary);if(ctx)await ctx.close();console.log(name,'total',summary.length,'mismatches',summary.filter(s=>!s.pass).length)}
};
(async()=>{const browser=await chromium.launch();try{for(const name of ['P02','P06'])await main(browser,name)}finally{await browser.close()}})()
