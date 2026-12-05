
const matrix=[];for(const [version,p] of [['before',bp],['after',ap]])for(const [label,width,height] of [['desktop',1440,900],['phone',390,640],['narrow',320,568],['short',390,480]]){
 await p.setViewportSize({width,height});await p.reload();if(!await p.locator('#detail-title').isVisible())await p.locator('[data-action="select-class"][data-id="'+ownP.id+'"]').click();
 const row=p.locator('tr[data-person="'+ownP.people[0].id+'"]');await row.scrollIntoViewIfNeeded();const normal=await row.boundingBox();await capture(p,'P',version+'-'+label+'-row');
 const enlarged=await text2x(p,'P',version+'-'+label+'-roster');await row.scrollIntoViewIfNeeded();await capture(p,'P',version+'-'+label+'-row-double');
 const geometry=await row.evaluate(e=>({box:e.getBoundingClientRect().toJSON(),name:e.querySelector('.cell-name').getBoundingClientRect().toJSON(),phone:e.querySelector('.cell-phone').getBoundingClientRect().toJSON(),note:e.querySelector('.cell-note').getBoundingClientRect().toJSON(),preview:e.querySelector('.note-preview')?.getBoundingClientRect().toJSON(),font:getComputedStyle(e.querySelector('.cell-note')).fontSize}));
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);matrix.push({version,label,viewport:[width,height],normal,enlarged,geometry,overflow});if(version==='after')assert.equal(overflow,0);
}
put('P','matched-layout.json',matrix);return matrix.map(x=>({version:x.version,size:x.label,rowNormal:x.normal.height,rowDouble:x.geometry.box.height,fonts:[x.enlarged.fontsExact,x.enlarged.count],lines:x.enlarged.linesExact,overflow:x.overflow}));
