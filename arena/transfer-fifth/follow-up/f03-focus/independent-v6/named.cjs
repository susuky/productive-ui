cases.named=async({p,e,w,v,dir,open,shape,snap,click,save,key,state,queue,settle,wait})=>{
  await open(coast,'dawn');await click('#palette-toggle');await click('#palette-new')
  async function enter(selector,text){await click(selector);await key('Control+a');await p.keyboard.insertText(text);await settle()}
  await enter('#palette-name','海岸晨色')
  await enter('[aria-label="Hex color 1"]','#3B9DB5');await click('#palette-add')
  await enter('[aria-label="Hex color 2"]','#D58435');await snap('create')
  await click('#palette-save');await snap('created')
  const transfer=p.waitForEvent('download');await click('#palette-export')
  const d=await transfer, file=path.join(dir,'coast-palette.json')
  await d.saveAs(file);await snap('palette-exported',false,{download:d.suggestedFilename()})
  await click('#palette-multi');await shape('dawn');await shape('reef');await snap('multi')
  await click('#palette-swatches button[data-color="#3B9DB5"]');await snap('filled')
  await click('#tool_undo');await snap('undone');await click('#tool_redo');await snap('redone')
  if(await p.locator('#palette-multi').getAttribute('aria-pressed')==='true')await click('#palette-multi')
  await click('#palette-toggle');await shape('shoal');await snap('switch')
  await queue('elem_id','id')
  await key('Tab');await snap('class-start')
  await key('End');await p.keyboard.insertText('淺海');await settle();await snap('class-finish');await key('Tab')
  const img=await save('named')
  const er=await editor(p.context().browser(),V[v],screens.find(([x])=>x===(w===1440?320:1440)))
  try{
    const p2=er.page
    const mark=async label=>{
      const data={label,...await p2.evaluate(observe),palette:await p2.locator('#palette-list').inputValue()}
      fs.appendFileSync(path.join(dir,'steps.jsonl'),JSON.stringify(data)+'\n')
      await p2.screenshot({path:path.join(dir,label+'.png')})
    }
    await er.open(img,'reef');await er.act('#palette-toggle');await er.settle();await mark('other-env')
    const chooser=p2.waitForEvent('filechooser');await er.act('#palette-import')
    await (await chooser).setFiles(path.resolve(file));await er.settle();await p2.waitForTimeout(200);await mark('import')
    await er.shape('shoal')
    await er.act('#palette-swatches button[data-color="#D58435"]');await er.settle();await mark('continued')
    await er.save(path.join(dir,'continued.svg'));await mark('saved-continued')
  }catch(e){await er.page.screenshot({path:path.join(dir,'other-env-failure.png')});throw e}
  finally{await er.page.context().close()}
}

