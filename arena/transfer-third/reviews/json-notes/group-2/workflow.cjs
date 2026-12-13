const {fs,path,root,group,read,entries,dims,input,wait,write,run,open,screen,snap}=require('./common.cjs');
const {btn,text,hit,press,note,summary,entriesAt,pick,menu,upload,expand,edit,mode,route,noteText,add,list,nav}=require('./ui.cjs');
const assert=require('node:assert/strict');
const expected=west=>{const doc=read('judging-input.json');if(west!==4)doc.route='冬日巡迴 📚';doc.branches[1].stops[1].books[0].copies=west;return doc};
const box=async e=>await e.count()?await e.first().boundingBox():null;
const suffix=process.env.REPEAT?'-retry':'';
const startup=async(b,alias,v,step)=>{
 const o=await open(b,alias,v);o.stage='trace';o.label=o.prefix+'-'+step+(o.mobile?suffix:'');o.trail=[];o.dialogs=[];
 o.p.on('dialog',async d=>{o.dialogs.push({message:d.message(),step:o.step});await d.accept()});
 return o;
};
async function mark(o,label){
 const file='trace/'+o.label+'-'+label;
 await screen(o,file);
 const data={stage:label,timestamp:new Date().toISOString(),image:file+'.png',ui:await summary(o),rows:await entriesAt(o),
 treeCells:{},note:await note(o).count()?await note(o).first().inputValue():null,route:await text(o,'冬日巡迴 📚').count()>0,
 current:await o.p.getByRole('region',{name:'目前欄位'}).allInnerTexts(),titleCellBounds:[],dialogs:[...o.dialogs]};
 for(const i of [1,4,7,8])data.treeCells[i]=await box(pick(o,i));
 for(const l of await o.p.getByRole('row',{name:/^(欄位 )?title\s*:/}).getByText('夜班手記',{exact:true}).all())data.titleCellBounds.push(await box(l));
 o.trail.push(data);write('trace/'+o.label+'.json',o.trail);
 return data;
}
async function guard(o,fn){
 try{await fn(o)}
 catch(e){const error=e.message.split('\n')[0];console.log(o.label,'EXC',o.step,error);write('trace/'+o.label+'-failure.json',{error,step:o.step,stack:e.stack.split('\n').filter(v=>v.includes(' at ')),dialog:o.dialogs});await mark(o,'failure')}
 finally{await o.ctx.close()}
}
async function download(o,label,west,work=false){
 await menu(o,work);const [d]=await Promise.all([o.p.waitForEvent('download',{timeout:4200}),press(o,work?'匯出工作檔':'下載 JSON')]);
 const name='downloads/'+o.label+'-'+label+'.json';const filename=path.join(group,name);await d.saveAs(filename);
 const file=JSON.parse(fs.readFileSync(filename,'utf8'));
 const info={name,kind:work?'work':'raw',downloadName:d.suggestedFilename(),timestamp:new Date().toISOString(),west};
 if(!work){try{assert.deepStrictEqual(file,expected(west));info.matches=true}catch(e){info.matches=false;info.difference=e.message}}
 else info.workKeys=Object.keys(file);
 console.log(o.label,label,work?info.workKeys:info.matches);o.trail.push(info);write('trace/'+o.label+'.json',o.trail);
 return filename;
}
const searchedit=o=>o.p.getByRole('textbox',{name:/搜尋/});
async function search(o){
 await hit(o,searchedit(o));await o.p.keyboard.insertText('夜班手記');await wait(645);await mark(o,'search-open');
 for(const key of ['one','two']){await press(o,/下一筆|Next result/);await wait(430);await mark(o,'search-'+key)}
 await hit(o,searchedit(o));await o.p.keyboard.press('Control+a');await o.p.keyboard.press('Backspace');await wait(465);
}
const undo=o=>press(o,/^(復原|Undo)/);
const redo=o=>press(o,/^(重做|Redo)/);

async function desktop(o){
 o.step=1;await upload(o);await wait(465);await mark(o,'initial');await download(o,'raw-start',4);
 o.step=2;await search(o);
 o.step=3;await expand(o);await mark(o,'before');await edit(o,4,7);await mark(o,'edited');await undo(o);await wait(300);await mark(o,'undo');await redo(o);await wait(300);await mark(o,'redo');
 o.step=4;await route(o);await wait(175);await mark(o,'tree-returned');
 o.step=5;await add(o,7,'西區留兩本');await mark(o,'west-added');await add(o,1,'東區只展示');await mark(o,'both-added');
 o.step=6;await nav(o,'west');await mark(o,'nav-west');await nav(o,'east');await mark(o,'nav-east');
 o.step=7;await nav(o,'west');await noteText(o,'西區留三本');await wait(320);await mark(o,'note-revised');await nav(o,'east');await press(o,'移除書籤');await wait(230);await mark(o,'east-removed');
 await download(o,'raw-removed',7);
 await add(o,1,'東區只展示');await wait(145);await mark(o,'east-readded');
 o.step=8;await download(o,'raw-edited',7);
 o.step=9;await nav(o,'west');await wait(300);await mark(o,'pre-export');await download(o,'work-to-phone',7,true);
}
async function receive(o,file){
 await upload(o,file);
 const conf=btn(o,/^(?:確認匯入|確認|載入工作檔|取代(?:目前文件|目前工作|並匯入)?|確定(?:匯入)?|繼續匯入|匯入)$/);
 if(await conf.count()===1){await mark(o,'confirm');await hit(o,conf,true)}
 await wait(875);return await mark(o,'received-first');
}
async function phone(o){
 o.step=10;const rec=await receive(o,path.join(process.env.SOURCE||group,'downloads/'+o.alias+'-1440x900-origin-work-to-phone.json'));
 console.log(o.prefix,'received',rec.note,rec.current.join('/').replace(/\s+/g,' ').slice(0,100),rec.treeCells[7]);
 o.step=11;await nav(o,'east');await mark(o,'east');await nav(o,'west');await mark(o,'west');
 await edit(o,7,8);let result=await mark(o,'edit-8');
 if(!result.rows.includes('copies:8')){
  console.log(o.label,'one tap unchanged; retapping the rendered digit');
  for(let k=1;k<=2;k++){
    const r=await pick(o,7).boundingBox();
    await o.p.touchscreen.tap(Math.round(r.x+8),Math.round(r.y+r.height/2));await wait(365);await mark(o,'numeric-'+k);
  }
  await o.p.keyboard.press('Control+a');await mark(o,'number-selected');
  await o.p.keyboard.insertText('8');await wait(300);await mark(o,'number-typed');await o.p.keyboard.press('Tab');await wait(300);
  result=await mark(o,'edit-8-retry');console.log(o.label,result.rows);
 }
 o.step=12;await undo(o);await wait(240);await mark(o,'undo');await redo(o);await wait(240);await mark(o,'redo');
 o.step=11;await hit(o,pick(o,8));await wait(200);await mark(o,'focus-8');await noteText(o,'西區已取一本');await wait(350);await mark(o,'note-updated');await download(o,'work-to-desktop',8,true);
 o.step=12;await search(o);await mode(o,'Code');await mark(o,'code');await mode(o,'Tree');await mark(o,'tree');
}
async function back(o,v){
 o.step=12;const base=o.alias+'-'+v.join('x')+'-phone'+suffix;
 const rec=await receive(o,path.join(group,'downloads/'+base+'-work-to-desktop.json'));
 console.log(o.label,'received',rec.note,rec.current.join('/').replace(/\s+/g,' ').slice(0,100),rec.treeCells[8]);
 await nav(o,'east');await mark(o,'east');await nav(o,'west');await mark(o,'west');await download(o,'raw-final',8);
}
async function once(b,alias,v,step,fn){const o=await startup(b,alias,v,step);await guard(o,fn)}
const allowed=process.argv[2]||'all',which=process.argv[3]||'.';
run(async b=>{for(const {alias} of entries){
 if(!new RegExp(which).test(alias))continue;
 if(['all','desktop'].includes(allowed))await once(b,alias,dims[0],'origin',desktop);
 if(['all','phone','back','roundtrip'].includes(allowed))for(const cases of [dims.slice(1,3),dims.slice(3,5)])await Promise.all(cases.map(async v=>{
 if(process.argv[4]&&!new RegExp(process.argv[4]).test(v.join('x')))return;
 if(allowed!=='back')await once(b,alias,v,'phone',phone);
 if(allowed!=='phone'&&fs.existsSync(path.join(group,'downloads/'+alias+'-'+v.join('x')+'-phone'+suffix+'-work-to-desktop.json')))await once(b,alias,dims[0],'back-'+v.join('x'),o=>back(o,v));
 }));
}});

