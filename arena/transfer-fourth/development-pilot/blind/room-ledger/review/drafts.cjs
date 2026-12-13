const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),url=require('node:url');
const folder=process.argv[2]||'review/drafts';fs.mkdirSync(folder,{recursive:true});
(async()=>{const browser=await chromium.launch();try{
for (const a of ['P02','P06']){
 const c=await browser.newContext({viewport:{width:320,height:480},isMobile:true,hasTouch:true,offline:true,locale:"zh-TW"}),p=await c.newPage(),records=[],dest=folder+'/'+a;
 p.setDefaultTimeout(2400);
 const tap=async name=>{await p.getByRole('button',{name,exact:typeof name==='string'}).tap();await p.waitForTimeout(130)},note=p.getByRole('textbox',{name:'備註'}),h=p.getByRole('heading',{level:2}).first();
 let allow=false;p.on('dialog',async d=>{records.push({dialog:d.message(),accepted:allow});if(allow)await d.accept();else await d.dismiss()});
 const read=async step=>{await p.screenshot({path:dest+'-'+step+'.png'});records.push({step,heading:await h.innerText(),note:await note.inputValue(),message:await p.getByRole('status').first().innerText()})};
 await p.goto(url.pathToFileURL(path.resolve(a,'index.html')).href);const fc=p.waitForEvent('filechooser');await tap('匯入');await(await fc).setFiles('input/samples/evening-shift.json');await p.waitForTimeout(200);
 await note.tap();await p.keyboard.press('Control+End');await p.keyboard.type('（再補一杯）');await read('draft');await tap('上一間');await read('after-prev');if((await h.innerText()).includes('306'))await tap('下一間');await read('returned');
 allow=true;const event=p.waitForEvent('download');await tap('匯出');await(await event).saveAs(dest+'-export.json');await read('exported');records.push({downloaded:JSON.parse(fs.readFileSync(dest+'-export.json')).rooms.at(-1).note});
 console.log(a,JSON.stringify(records));fs.writeFileSync(dest+'.json',JSON.stringify(records,null,2)+'\n');await c.close();
}
}finally{await browser.close()}})();
