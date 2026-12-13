const {run,screens,out}=require('./lib.cjs')
;(async()=>{
for(const kind of ['test','base','first'])for(const sz of screens.slice(1)){
 await run('touch-continue',[kind],[sz],async({page,shape,dir,note,act,settle,save,log})=>{
 await note('reloaded',true)
 const box=await page.locator('#svgcontent text').first().boundingBox()
 const pos=[box.x+box.width/2,box.y+box.height/2]
 log.tapPoint=pos
 await page.touchscreen.tap(...pos)
 await page.touchscreen.tap(...pos)
 const st=await note('two-taps',true)
 if(st.focus.includes('input#text')){
 await page.keyboard.press('End');await page.keyboard.type('Q')
 await act('#tool_select')
 }else if(st.selected.includes('svg_1')){
 await page.keyboard.press('ArrowRight')
 }
 await note('after-key',true)
 await shape('seal');await page.keyboard.press('ArrowRight');await note('also-moved-seal',true)
 log.download=await save(out(dir,'continued.svg'))
 },out('text-'+kind+'-'+sz[0],'first.svg'))
}
})()
