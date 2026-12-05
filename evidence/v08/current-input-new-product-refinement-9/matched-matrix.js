
const matrix=[];
global.amBefore=await open('A','before',true);global.amAfter=await open('A','after',true);
for(const [version,p] of [['before',amBefore],['after',amAfter]]){
 await importFile(p,'A');await p.locator('[data-open="'+fixture('A').notes[0].id+'"]').click();
 for(const [label,width,height] of [['desktop',1440,900],['phone',390,640],['narrow',320,568],['short',390,480]]){
  await p.setViewportSize({width,height});await p.reload();await p.getByRole('button',{name:'編輯這杯',exact:true}).click();
  const fieldInfo=async()=>p.locator('[name=origin],[name=roaster]').evaluateAll(es=>es.map(e=>({tag:e.tagName,name:e.name,value:e.value,box:e.getBoundingClientRect().toJSON(),font:getComputedStyle(e).fontSize,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight})));
  await p.locator('[name=origin]').scrollIntoViewIfNeeded();const normalFields=await fieldInfo();await capture(p,'A',version+'-'+label+'-origin');
  const enlarged=await text2x(p,'A',version+'-'+label+'-editor');
  await p.locator('#addFlavor').scrollIntoViewIfNeeded();await capture(p,'A',version+'-'+label+'-flavor-double');
  const action=await p.locator('#addFlavor').evaluate(e=>{const r=e.getBoundingClientRect(),text=e.firstChild;const chars=[0,1].map(i=>{const range=document.createRange();range.setStart(text,i);range.setEnd(text,i+1);return range.getBoundingClientRect().toJSON()});return {box:r.toJSON(),font:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight,characters:chars};});
  await p.locator('[name=origin]').scrollIntoViewIfNeeded();const enlargedFields=await fieldInfo();await capture(p,'A',version+'-'+label+'-origin-double');
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  matrix.push({version,label,viewport:[width,height],normalFields,enlarged,action,enlargedFields,overflow});
  if(version==='after'){assert.equal(action.characters[0].y,action.characters[1].y);assert.equal(overflow,0);for(const f of enlargedFields)assert.ok(f.scrollHeight<=f.clientHeight+1);}
 }
}
put('A','matched-layout.json',matrix);return matrix.map(x=>({version:x.version,size:x.label,fonts:[x.enlarged.fontsExact,x.enlarged.count],numericLines:x.enlarged.linesExact,button:[x.action.box.width,x.action.box.height],horizontalLabel:x.action.characters[0].y===x.action.characters[1].y,fields:x.enlargedFields.map(f=>({name:f.name,tag:f.tag,width:f.box.width,height:f.box.height,fullHeight:f.scrollHeight<=f.clientHeight+1})),overflow:x.overflow}));
