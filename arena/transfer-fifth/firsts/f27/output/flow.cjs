const run=require('./browser.cjs'), {open,select}=require('./drawing.cjs'), assert=require('node:assert/strict'),fs=require('node:fs')
const mark=process.argv[2]||'test'
const inspect=page=>page.evaluate(()=>{
 const {svgCanvas:c}=window.svgEditor
 const shapes=['mainsail','jib','sky','sun'].map(id=>document.getElementById(id)).filter(Boolean)
 return {fills:shapes.map(el=>el.getAttribute('fill')), paint:shapes.map(el=>getComputedStyle(el).fill), alpha:shapes.map(el=>el.getAttribute('fill-opacity')), stroke:shapes.map(el=>el.getAttribute('stroke')), selected:c.getSelectedElements().filter(Boolean).map(e=>e.id), mode:c.getMode(), history:c.undoMgr.getUndoStackSize(),redo:c.undoMgr.getRedoStackSize(), work:document.querySelector('#workarea').getBoundingClientRect().toJSON(), view:document.documentElement.scrollWidth}
})
let fails=0
run(async ctx=>{
 const {page,tap,width,grab,context,browser,url}=ctx
 const p=s=>page.locator('#palette '+s),act=s=>tap(p(s)),check=async title=>{let info=await inspect(page);console.log(width,title,JSON.stringify(info));return info}
 const snap=x=>grab(mark+'-'+x)
 try{
 await snap('intro');await open(ctx);await snap('open');const start=await check('open')
 await select(ctx)
 await snap('single');const one=await check('single')
 if(width<700) await tap('#touch_multi')
 await select(ctx,123,76,true);const both=await check('both')
 await snap('both')
 await act('#toggle');await snap('standard')
 await act('#new');await snap('new')
 await p('#name').fill('Atelier 海港')
 const colors=p('.color-row input[type=text]')
 await colors.first().fill('#476ba1');await act('#add')
 await colors.nth(1).fill('#90C');await act('#add')
 await colors.nth(2).fill('DDF299');await snap('form')
 await act('#save');await snap('saved')
 await act('#edit');await p('#name').fill('Sail Atlas')
 await colors.nth(0).fill('0277BE')
 await act('.color-row:nth-child(3) .up');await act('.color-row:nth-child(3) .danger')
 await snap('edit')
 await act('#save')
 const [file]=await Promise.all([page.waitForEvent('download'),act('#export')]);const jsonPath='output/'+mark+'-palette-'+width+'.json'
 await file.saveAs(jsonPath)
 const saved=JSON.parse(fs.readFileSync(jsonPath,'utf8')); console.log('exported',file.suggestedFilename(),saved)
 assert.deepEqual(saved,{name:'Sail Atlas',colors:['#0277BE','#DDF299']})
 await act('#grid .square:first-child');await snap('painted')
 const after=await check('painted')
 await tap('#tool_undo');await snap('undo');const undo=await check('undo')
 await tap('#tool_redo');await snap('redo');const redo=await check('redo')
 await tap('#main_button #popupToggle')
 const [down]=await Promise.all([page.waitForEvent('download'),tap('#tool_save')])
 const svgPath='output/'+mark+'-drawing-'+width+'.svg'
 await down.saveAs(svgPath);console.log('downloaded',down.suggestedFilename())
 assert.deepEqual(one.selected,['mainsail']);assert.equal(start.work.height,one.work.height);assert.equal(both.selected.length,2)
 assert.deepEqual(after.fills.slice(0,2),['#0277BE','#0277BE']);assert.equal(after.history,both.history+1)
 assert.deepEqual(after.stroke,both.stroke);assert.deepEqual(after.alpha,both.alpha)
 assert.deepEqual(undo.fills,both.fills);assert.deepEqual(undo.paint,both.paint);assert.deepEqual(redo.paint,after.paint)
 assert.equal(undo.history,both.history);assert.equal(redo.history,after.history)
 assert.equal(after.view,width);assert.equal(after.work.height,start.work.height)
 await page.reload();await page.waitForTimeout(530)
 await act('#toggle'); assert.equal(await p('#list').inputValue(),'Sail Atlas')
 assert.deepEqual(await p('#grid span').allTextContents(),saved.colors)
 await snap('persisted')
 console.log('reload passed',width)
 const clean=await browser.newContext({viewport:{width,height:ctx.height},hasTouch:width<700,isMobile:width<700});
 const newPage=await clean.newPage();newPage.setDefaultTimeout(3000)
 newPage.on('pageerror',e=>console.log('newPage error',e.message))
 await newPage.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker});
 await newPage.goto(url);await newPage.waitForTimeout(360)
 const press=async sel=>newPage.locator(sel)[width<700?'tap':'click']()
 await open({page:newPage,tap:press},svgPath); const reloaded=await inspect(newPage);console.log('reloaded',reloaded.fills)
 assert.deepEqual(reloaded.paint,after.paint);
 await press('#palette #toggle')
 const [input]=await Promise.all([newPage.waitForEvent('filechooser'),press('#palette #import')])
 await input.setFiles(jsonPath);await press('#palette #save')
 assert.equal(await newPage.locator('#palette #list').inputValue(),'Sail Atlas')
 assert.deepEqual(await newPage.locator('#palette #grid span').allTextContents(),saved.colors)
 await newPage.screenshot({path:'output/'+mark+'-imported-'+width+'.png'})
 await clean.close();console.log('PASS',width)
 }catch(e){console.log('FAIL',width,e);await snap('error');fails++}
}).then(()=>{process.exitCode=fails?1:0})
