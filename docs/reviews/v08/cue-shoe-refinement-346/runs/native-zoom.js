const h=state.test,result=[];
for(const kind of ['cue','shoe']){
 const p=state.pages[kind],win=state.zoomWindows[kind][0];
 await p.setViewportSize({width:1440,height:1000});
 const before=await h.native(kind,kind+'-nativezoom-before-native');
 const xargs={env:{...process.env,DISPLAY:':346'},encoding:'utf8'};
 execFileSync('xdotool',['windowfocus','--sync',win],xargs);
 execFileSync('xdotool',['key','--clearmodifiers','ctrl+0'],xargs);
 const measure=()=>p.evaluate(()=>({innerWidth,innerHeight,outerWidth,outerHeight,devicePixelRatio,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},rootFont:getComputedStyle(document.documentElement).fontSize}));
 const at100=await measure();
 execFileSync('xdotool',['key','--clearmodifiers','--delay','150','ctrl+plus','ctrl+plus','ctrl+plus','ctrl+plus','ctrl+plus'],xargs);
 await p.waitForFunction(dpr=>devicePixelRatio>=dpr*1.99,at100.devicePixelRatio);
 const at200=await measure();h.assert.ok(at200.devicePixelRatio/at100.devicePixelRatio>=1.99);
 await capture(kind,kind+'-native-browser-zoom200-populated');
 if(kind==='cue')await p.locator('[data-edit-task="'+state.workIds.cueTask+'"]').click();else await p.locator('[data-action=edit]').click();
 const fields=await h.readEditor(kind);await capture(kind,kind+'-native-browser-zoom200-active-top');
 await p.locator('[name=notes]').click();await p.locator('[name=notes]').press('Control+End');await capture(kind,kind+'-native-browser-zoom200-active-end');
 const save=p.locator(kind==='cue'?'#form button[type=submit]':'#save-button'),saveBounds=await save.boundingBox();h.assert.deepEqual(await h.readEditor(kind),fields);await save.click();await p.locator('#editor').waitFor({state:'hidden'});
 const after=await h.native(kind,kind+'-nativezoom-after-native');h.assert.deepEqual(after,before);h.assert.ok(fs.readFileSync(path.join(ev,kind+'-nativezoom-before-native.json')).equals(fs.readFileSync(path.join(ev,kind+'-nativezoom-after-native.json'))));
 execFileSync('xdotool',['windowfocus','--sync',win],xargs);execFileSync('xdotool',['key','--clearmodifiers','ctrl+0'],xargs);await p.waitForFunction(dpr=>devicePixelRatio===dpr,at100.devicePixelRatio);
 result.push({kind,method:'X11 native Chrome keyboard Ctrl+plus five times; Ctrl+0 reset',window:win,at100,at200,afterReset:await measure(),saveBounds,completeNativeValuesEqual:true,completeNativeBytesEqual:true});
}
h.write('native-browser-zoom200-results',result);
const p=state.pages.shoe;await p.setViewportSize({width:1440,height:1000});await p.locator('[data-filter=all]').click();await p.locator('[data-record="'+state.workIds.shoe+'"]').click();
const before=await h.native('shoe','shoe-search-before-native');await p.locator('#search').fill('no-match-346-xyz');await capture('shoe','shoe-search-no-matches');
h.assert.equal(await p.locator('.work-ticket').count(),0);await p.locator('#search').fill('');await p.getByRole('heading',{name:h.inputs.shoe.main.customer,exact:true}).waitFor();
const after=await h.native('shoe','shoe-search-clear-native');h.assert.equal(after.view.selected,before.view.selected);h.assert.deepEqual(after.records,before.records);h.assert.deepEqual(after.drafts,before.drafts);await capture('shoe','shoe-search-selection-restored');h.write('shoe-search-clear-result',{selectedBefore:before.view.selected,selectedAfter:after.view.selected,completeRecordsEqual:true,completeDraftsEqual:true,beforeView:before.view,afterView:after.view});
return result;
