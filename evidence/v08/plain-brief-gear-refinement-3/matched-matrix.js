
const matrix=[];for(const [version,p] of [['before',bg],['after',ag]])for(const [label,width,height] of [['desktop',1440,900],['phone',390,640],['narrow',320,568],['short',390,480]]){
 await p.setViewportSize({width,height});await p.reload();await capture(p,'G',version+'-'+label+'-list');
 const action=await p.locator('.object-link').first().evaluate(e=>({box:e.getBoundingClientRect().toJSON(),decoration:getComputedStyle(e.querySelector('.gear-name')).textDecorationLine,color:getComputedStyle(e.querySelector('.gear-name')).color}));
 await p.locator('[data-action="detail"]').first().tap();await p.getByRole('button',{name:'修改紀錄',exact:true}).tap();await p.waitForFunction(()=>document.activeElement?.id==='borrower');
 const enlarged=await text2x(p,'G',version+'-'+label+'-editor');await p.locator('#loan-note').scrollIntoViewIfNeeded();await capture(p,'G',version+'-'+label+'-editor-double');assert.equal(await p.locator('#loan-note').inputValue(),fixture('G').data.loans[0].note);
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);const close=await p.getByRole('button',{name:'關閉',exact:true}).boundingBox();await p.getByRole('button',{name:'關閉',exact:true}).tap();
 const primary=await p.locator('#main-action').innerText();matrix.push({version,label,viewport:[width,height],action,enlarged,close,overflow,primary});if(version==='after'){assert.match(primary,/新增借出/);assert.equal(action.decoration,'underline');assert.equal(overflow,0);}
}
put('G','matched-layout.json',matrix);return matrix.map(x=>({version:x.version,size:x.label,fonts:[x.enlarged.fontsExact,x.enlarged.count],lines:x.enlarged.linesExact,decoration:x.action.decoration,overflow:x.overflow,primary:x.primary}));
