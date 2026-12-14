'use strict';
const fs=require('node:fs');
const input=JSON.parse(fs.readFileSync('input/product/sample.json'));
require('./harness.cjs')('native',async({width,height,touch,p,open,click,act,capture,file,log,check})=>{
  const read=async(sel,page=p)=>(await page.locator(sel).innerText()).trim();
  const field=(name,page=p)=>page.locator('#edit [name="'+name+'"]');
  const value=(name,page=p)=>field(name,page).inputValue();
  const current=(page=p)=>read('#selected',page);
  const currentPage=(page=p)=>read('#pages button[aria-pressed=true]',page);
  const selectFromList=async(n,page=p)=>{
    if(touch)await act('#selected',page);
    await act('#list button:nth-child('+n+')',page);
  };
  const enter=async(name,text,page=p)=>{
    const target=field(name,page);
    await click(target);
    if(touch){
      await page.keyboard.press('End');
      const n=(await target.inputValue()).length;
      for(let i=0;i<n;i++)await page.keyboard.press('Backspace');
    }else await page.keyboard.press('Control+a');
    await page.keyboard.type(String(text));
    await page.keyboard.press('Enter');
    check((await target.inputValue())===String(text),'Entered '+name+' '+text,await target.inputValue());
  };
  const undo=async(page=p)=>touch?act('#undo',page):page.keyboard.press('Control+z');
  const exportFile=async(sel,name,page=p)=>{
    if(sel==='#export')await act('summary',page);
    const wait=page.waitForEvent('download');
    await act(sel,page);
    const d=await wait;
    const dest=file(name);
    await d.saveAs(dest);
    log.files.push({name:d.suggestedFilename(),saved:dest});
    return dest;
  };
  const importFile=async(location,page)=>{
    await act('summary',page);
    const wait=page.waitForEvent('filechooser');
    await act('#import',page);
    const chooser=await wait;
    await chooser.setFiles(location);
    await page.locator('#toast').filter({hasText:'Project imported'}).waitFor();
  };
  function verifyLayout(view) {
    const {paper,geometry,scroll,viewport}=view;
    check(viewport[0]===width&&viewport[1]===height&&scroll[0]===width&&scroll[1]===height&&view.devicePixelRatio===1&&view.language==='en-US'&&!!view.touchPoints===touch,view.name+' viewport & document', {viewport,scroll,dpr:view.devicePixelRatio,touch:view.touchPoints});
    check(paper.x>=0&&paper.y>=0&&paper.y+paper.height<=height&&paper.x+paper.width<=width&&paper.width>0,view.name+' A4 fully on screen',paper);
    check(geometry.length>=5&&geometry.every(([n,v,b])=>b.y>=0&&b.x>=0&&b.y+b.height<=height&&b.x+b.width<=width),view.name+' fields visible with sheet',geometry);
  }
  const start=await capture('start');
  verifyLayout(start);
  check(start.page==='Front'&&start.status==='Ready to print'&&start.selected.includes('2027-03-20')&&start.gap.includes('6 mm'),'Sample Front and first Studio pass',start.selected);
  if(touch){
    await act('#selected');
    await capture('list');
    await act('#list button:nth-child(2)');
  }else{
    for(let i=0;i<12;i++){
      await p.keyboard.press('Tab');
      if(await p.locator('#list button:nth-child(2):focus').count())break;
    }
    check(await p.locator('#list button:nth-child(2):focus').count(),'Tab to duplicate in inventory');
    await p.keyboard.press('Enter');
  }
  check((await current()).includes('2027-03-21'),'Selected later Studio pass using list',await current());
  await enter('x',102);
  const edge=await capture('touching');
  check(edge.status==='Ready to print'&&edge.gap.includes('Edge to edge')&&!edge.warning,'Touching edges allowed');
  await enter('x',101.8);
  const overlap=await capture('overlap');
  verifyLayout(overlap);
  check(overlap.status.includes('2 stickers flagged')&&overlap.warning.includes('#1 Studio pass')&&overlap.warning.includes('2027-03-20'),'0.2 mm overlap identifies earlier duplicate',overlap.warning);
  await act('#clear');
  const moved=await capture('clear');
  check(moved.status==='Ready to print'&&Number(await value('x'))>=102,'Move clear only changes selected position',await value('x'));
  await undo();
  check(await value('x')==='101.8','Single undo restores overlap');
  await undo();
  check(await value('x')==='102','Single undo restores prior field');
  await undo();
  check(await value('x')==='108','Previous edit restored original duplicate');
  await act('#left');
  const rotated=await capture('rotation');
  verifyLayout(rotated);
  check(rotated.warning.includes('Outside')&&rotated.warning.includes('#4 Crew')&&rotated.warning.includes('#5 Artist')&&await value('rotation')==='-90','Quarter turn reports all conflicts',rotated.warning);
  await act('#status');
  check((await current()).includes('#4 Crew'),'Next flagged sticker selected',await current());
  await undo();
  check(await value('rotation')==='0'&&(await current()).includes('#2 Studio pass'),'Undo selects edited duplicate and reverses rotation',await current());
  await act('#right');
  check(await value('rotation')==='90','Clockwise quarter turn');
  await undo();
  const b=await p.locator('#paper').boundingBox();
  const cy=b.y+37*b.height/297;
  const sx=b.x+153*b.width/210;
  const ex=b.x+57*b.width/210;
  if(touch){
    const session=await p.context().newCDPSession(p);
    const stroke=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined ? [] : [{x,y:cy,id:0}]});
    await stroke('touchStart',sx);
    for(let i=1;i<=6;i++)await stroke('touchMove',sx+(ex-sx)*i/6);
    await new Promise(done=>setTimeout(done,180));
    await stroke('touchEnd');
    await session.detach();
    await new Promise(done=>setTimeout(done,250));
  }else{
    await p.mouse.move(sx,cy);
    await p.mouse.down();
    await p.mouse.move(ex,cy,{steps:6});
    await p.mouse.up();
  }
  const drag=await capture('covered');
  check(Math.abs(Number(await value('x'))-12)<1&&drag.warning.includes('Overlaps'),'Drag over twin via '+(touch?'touch':'mouse'),await value('x'));
  await selectFromList(1);
  check((await current()).includes('2027-03-20')&&(await read('#warning')).includes('2027-03-21'),'Select obscured twin from list',await current());
  await undo();
  check(await value('x')==='108'&&(await current()).includes('2027-03-21'),'One undo for whole drag',await value('x'));
  if(touch){
    await act('#prev');
    check((await current()).includes('#1'),'Previous sticker',await current());
    await act('#next');
    check((await current()).includes('#2'),'Next sticker',await current());
  }
  await act('#pages button:nth-child(2)');
  await act('#paper [data-id="desk"]');
  check((await current()).includes('#4 Help desk'),'Select Help desk directly on sheet',await current());
  await enter('x',-10);
  check((await read('#warning')).includes('Outside'),'5 mm margin flagged for negative x',await read('#warning'));
  await enter('x',68.5);
  await enter('y',135.25);
  await enter('width',68.75);
  await enter('height',38.5);
  await enter('rotation',22.5);
  const updated=await capture('geometry');
  verifyLayout(updated);
  check(!updated.warning&&updated.page==='Spare','Free space after edits');
  if(touch)await act('#toggle');
  await enter('text','A & B <desk>');
  await enter('date','2027-04-03');
  await capture('lettering');
  if(touch)await act('#toggle');
  await act('#pages button:nth-child(1)');
  check((await current()).includes('#2 Studio pass'),'Front remembers selected twin',await current());
  await act('#pages button:nth-child(2)');
  check((await current()).includes('#4 A & B'),'Spare remembers edited label',await current());
  if(touch)await act('#save');
  else await p.keyboard.press('Control+s');
  await p.locator('#toast').filter({hasText:'Saved in this browser'}).waitFor();
  await p.reload();
  await p.locator('#paper [data-id]').first().waitFor();
  const restored=await capture('resume');
  check(restored.selected.includes('2027-04-03')&&restored.page==='Spare'&&await value('rotation')==='22.5','Saved project resumes on page and sticker',restored.selected);
  await act('summary');
  await capture('project');
  await act('summary');
  const projectFile=await exportFile('#export','portable.json');
  const exported=JSON.parse(fs.readFileSync(projectFile));
  const desired={...input.pages[1].stickers[3],text:'A & B <desk>',date:'2027-04-03',x:68.5,y:135.25,width:68.75,height:38.5,rotation:22.5};
  const wanted=structuredClone(input);
  wanted.pages[1].stickers[3]=desired;
  check(exported.version===1&&JSON.stringify(exported.pages)===JSON.stringify(wanted.pages)&&exported.name===wanted.name,'Two pages, original order, art and all edits preserved in JSON',exported.pages[1].stickers[3]);
  check(exported.selection?.page==='p-spare'&&exported.selection?.sticker==='desk','Portable selection uses IDs',exported.selection);
  await exportFile('#download','sheet.svg');
  const independent=await open();
  check(await currentPage(independent)==='Front','Fresh context starts with sample');
  await importFile(projectFile,independent);
  const handoff=await capture('handoff',independent);
  check(handoff.page==='Spare'&&handoff.selected.includes('#4 A & B')&&await value('width',independent)==='68.75'&&await value('rotation',independent)==='22.5','Import in fresh context resumes exact page, sticker and edits',handoff.selected);
  await undo(independent);
  check(await currentPage(independent)==='Front'&&(await current(independent)).includes('#1 Studio pass'),'Undo imported project',await current(independent));
  await importFile('input/product/sample.json',p);
  check(await currentPage()==='Front'&&(await current()).includes('2027-03-20'),'Version 1 import without selection',await current());
  await undo();
  check(await currentPage()==='Spare'&&(await current()).includes('#4 A & B'),'Undo import restores edited project and selection',await current());
  if(!touch){
    await act('#print');
    await p.pdf({path:file('print.pdf'),preferCSSPageSize:true,printBackground:true});
    log.files.push({saved:file('print.pdf')});
  }
});
