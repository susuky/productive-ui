const {main,save,file,open,upstream,z,y,Y}=require('./suite-b.cjs')
async function menu(a){
 let {act,key,mark,page}=a
 await open(a)
 for(let i=0;i<2;i++){
 if(await page.locator('#tool_save_as').isVisible())await key('Escape')
 await act('#main_button')
 let before=await page.locator('#tool_save_as').isVisible()
 if(!before){await mark('not-open'+i);await act('#main_button')}
 try{await page.locator('#tool_save_as').waitFor({state:'visible',timeout:650})}catch(e){await mark('first-toggle-missed'+i);await act('#main_button')}
 let shown=await page.locator('#tool_save_as').isVisible()
 await key('Escape')
 let escaped=!await page.locator('#tool_save_as').isVisible()
 await act('#main_button')
 let r=await mark('reopen'+i,{before,shown,escaped})
 try{let name=await a.download('#tool_save_as','try'+i+'.svg');await mark('ok'+i,{name})}catch(e){await mark('blocked'+i,{error:e.message.slice(0,210)},true);if(!await page.locator('#tool_save_as').isVisible())await act('#main_button');let name=await a.download('#tool_save_as','retry'+i+'.svg');await mark('retry'+i,{name})}
 }
}
async function clicks(a){
 let {act,tap,key,mark,glyph,type}=a
 await open(a)
 for(let [i,id] of ['wordIris','bIris','listIris'].entries()){
 let pt=await glyph(id,2,.32)
 await act('#tool_select');await tap(pt);await key('ArrowRight');await tap(pt);await key('ArrowDown');await mark('key'+i)
 await act('#tool_select');pt=await glyph(id,2,.32);await tap(pt);await act('#tool_undo');await act('#tool_redo');await tap(pt);await key('ArrowLeft');await mark('history'+i)
 await act('#tool_select');pt=await glyph(id,2,.32);await tap(pt);await act('#palette-toggle');await act('#palette-toggle');await tap(pt);await key('ArrowUp');await mark('palette'+i)
 await act('#tool_select');pt=await glyph(id,2,.32);await tap(pt,2);await type('V');await mark('double'+i,{},true);await act('#tool_select')
 }
 await mark('saved',{name:await a.svg('continue')})
}
async function draw(a){
 let {act,key,mark,loc,swipe,page}=a
 await open(a)
 let pt=(x,y)=>loc('#svgcontent',x,y)
 await act('#tools_rect');await swipe(await pt(.56,.32),await pt(.72,.46));let sel=(await mark('rect')).sel
 await act('#tool_line');await swipe(await pt(.58,.6),await pt(.82,.71));let line=(await mark('line')).sel
 await act('#tool_select');await act('#'+sel[0]);await act('#'+line[0],{modifiers:['Shift']})
 await act('#tool_group_elements');await mark('group');await key('ArrowRight');await mark('moved');await act('#tool_ungroup');await mark('ungroup')
 await act('#sidepanel_handle');await mark('panel',{},true);await act('#layer_new');await mark('create',{},true)
 let input=page.locator('#se-prompt-dialog input').first()
 if(!await input.isVisible())await act('#layer_new')
 if(await input.isVisible()){await act('#se-prompt-dialog input');await key('Control+a');await a.type('Tidepool');await key('Enter');await mark('added',{},true)}
 if(await input.isVisible()){
 let controls=await a.inspect();save(a.prefix+'-prompt.json',controls.filter(v=>/prompt/i.test(JSON.stringify(v))))
 let ok=page.getByRole('button',{name:/^(OK|Save)$/i}).first();if(await ok.isVisible())a.mobile?await ok.tap():await ok.click();else await key('Escape')
 }
 await act('#sidepanel_handle');await mark('layers',{},true);await mark('result',{name:await a.svg('new')})
}
main(async(work,b,sizes)=>{for(let s of sizes){
 await work('clicks',s,clicks)
 await work('match',s,menu);await work('upstream',s,menu,{site:upstream})
 await work('draw',s,draw)
}})
