const {fs,path,root,group,read,entries,dims,input,wait,write,run,open,screen,snap}=require('./common.cjs');
const btn=(o,name)=>o.p.getByRole('button',{name,exact:typeof name==='string'});
const text=(o,name)=>o.p.getByText(name,{exact:typeof name==='string'});
const hit=async(o,l,button=false)=>{if(o.mobile)await l.tap();else if(button)await l.press('Enter');else await l.click();await wait(65)};
const press=async(o,name)=>hit(o,btn(o,name),true);
const note=o=>o.p.getByRole('textbox',{name:/筆記/});
const summary=async o=>(await snap(o)).split('\n').filter(s=>!/(Click to|Drag to|rowgroup|table|cell|row\b)/.test(s)).join('\n');
const entriesAt=async o=>(await o.p.getByRole('row',{name:/^(欄位 )?copies\s*:/}).allInnerTexts()).map(x=>x.replace(/\s/g,''));
const pick=(o,val)=>o.p.getByRole('row',{name:/^(欄位 )?copies\s*:/}).getByText(String(val),{exact:true});
const menu=async(o,work)=>{if(o.mobile && await btn(o,work?'工作檔':'JSON').count())await press(o,work?'工作檔':'JSON')};
async function upload(o,file=input){const work=file!==input;await menu(o,work);const [fc]=await Promise.all([o.p.waitForEvent('filechooser'),press(o,work?'匯入工作檔':'載入 JSON')]);await fc.setFiles(file);await wait(260)}
const expand=async o=>{await press(o,/全部展開|展開全部|Expand all fields/);await wait(90)};
async function edit(o,from,to){
 const target=pick(o,from);await hit(o,target);
 await o.p.keyboard.press('Control+a');await o.p.keyboard.insertText(String(to));await o.p.keyboard.press('Tab');await wait(300);
}
const mode=async(o,name)=>{
 await press(o,/切換 Tree|Tree ▾|Code ▾/); await wait(215); const option=btn(o,name);
 let coord=await option.boundingBox();if(o.mobile&&o.alias==='V14'&&name==='Tree'){console.log('option',coord,'bar',await btn(o,/Code ▾/).boundingBox());await screen(o,'probe/'+o.prefix+'-preoption');}if(o.mobile&&coord&&coord.y>=0&&coord.y+coord.height<o.height&&coord.x>=0&&coord.x+coord.width/2<o.width){
  await o.p.touchscreen.tap(coord.x+Math.min(coord.width,o.width-coord.x)/2,coord.y+coord.height/2);await wait(170);
 }else try{await hit(o,option,true)}catch(e){
 if(!o.mobile)throw e; const pos=await option.boundingBox();
 const msg={reason:e.message.split('\n')[0],pos,action:'touchscreen.tap at visible centre',name};
 console.log(o.prefix,msg);(o.adaptations??=[]).push(msg);await screen(o,(o.stage||'probe')+'/'+o.prefix+'-menu-before-'+name);
 const x=pos.x+pos.width/2,y=pos.y+pos.height/2;
 if(x<0||y<0||x>o.width||y>o.height)throw e;await o.p.touchscreen.tap(x,y)
}await wait(260);
 if(o.mobile&&name==='Tree'&&await btn(o,/^Code ▾/).count()&&!(await option.count())){
 console.log(o.prefix,'reopen visible Code menu');(o.adaptations??=[]).push({action:'reopen visible Code menu after tap landed in Code area'});await press(o,/^Code ▾/);await wait(350);await option.press('Enter');await wait(200);(o.adaptations??=[]).push({action:'keyboard Enter on visible Tree item after touch failed'})
 }
 if(!o.mobile&&await option.count()){console.log(o.prefix,'option',name,'keyboard retained menu; using visible option');await option.click();await wait(130)}
};
async function route(o){
 await mode(o,'Code');
 const line=text(o,/^"route"$/);
 if(!await line.count())throw Error('missing code line: '+(await o.p.locator('body').innerText()).slice(0,200));
 const r=await line.first().boundingBox();const p=o.p;
 if(o.mobile)await p.touchscreen.tap(r.x+4,r.y+r.height/2);else await p.mouse.click(r.x+4,r.y+r.height/2);
 await wait(100);
 for(const key of ['Control+Home','ArrowDown','ArrowDown','Shift+End'])await p.keyboard.press(key);
 await p.keyboard.insertText('  "route": "冬日巡迴 📚",');await wait(195);
 const shown=await p.locator('body').innerText();
 if(!shown.replace(/\s/g,'').includes('"route":"冬日巡迴📚",'))throw Error('code change not visible: '+shown.slice(0,235));
 if(o.mobile)await wait(170);await mode(o,'Tree');await expand(o);
 if(!await text(o,'冬日巡迴 📚').count()||!await pick(o,7).count())throw Error('tree recheck '+(await p.locator('body').innerText()).slice(0,170));
}
async function noteText(o,value){
 await hit(o,note(o)); await o.p.keyboard.press('Control+a');await o.p.keyboard.insertText(value);await wait(220);
}
async function add(o,val,value){
 await hit(o,pick(o,val));await press(o,'加入書籤');await wait(125);await noteText(o,value);
}
const list=async o=>{if(o.mobile)await press(o,/^書籤\s*\d/)};
module.exports={btn,text,hit,press,note,summary,entriesAt,pick,menu,upload,expand,edit,mode,route,noteText,add,list};
async function nav(o,side){
 await list(o);await hit(o,btn(o,side==='west'?/西區留|西區已取/:/東區只展示/),true);await wait(270);
}
async function visualSteps(o,stage='visual'){
 o.stage=stage;
 await upload(o);await wait(930);
 if(!(await o.p.locator('body').innerText()).includes('詠芯'))throw Error('未載入判定用 JSON');
 await screen(o,stage+'/'+o.prefix+'-initial');await expand(o);await edit(o,4,7);await route(o);
 await add(o,7,'西區留兩本');await add(o,1,'東區只展示');
 await nav(o,'west');await noteText(o,'西區留三本');await wait(1350);await screen(o,stage+'/'+o.prefix+'-active');
 const info={timestamp:new Date().toISOString(),sizes:o.prefix,tree:await entriesAt(o),ui:await summary(o),adaptations:o.adaptations||[]};
 write(stage+'/'+o.prefix+'-record.json',info);console.log(o.prefix,'done',info.ui.includes('西區留三本'),info.tree.join(','));
}
module.exports={...module.exports,nav,visualSteps};
