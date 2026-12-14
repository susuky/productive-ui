const {run}=require('./kit.cjs')
let jobs={}
jobs['文件']=async t=>{
 let {goto,act,open,save,snap,key,shot,check,by}=t
 await goto(null);let blank=await snap('空白')
 await open('lagoon.svg','reef');let a=await snap('空白開 A');await act('#tool_undo');let bu=await snap('復原空白');await shot('blank')
 await act('#tool_redo');let ar=await snap('重做 A');await shot('a')
 await open('shore.svg','moon');let b=await snap('開 B');await shot('b')
 await open(null);let cc=await snap('取消選檔')
 const eq=(a,b)=>JSON.stringify([a.name,a.dimensions,a.layers,Object.keys(a.shapes)])===JSON.stringify([b.name,b.dimensions,b.layers,Object.keys(b.shapes)])
 check('空白',eq(blank,bu),[bu.name,bu.dimensions,bu.layers],[blank.name,blank.dimensions,blank.layers]);check('重做 A',eq(a,ar))
 check('取消',eq(b,cc)&&b.h[0]===cc.h[0])
 await act('#tool_undo');let au=await snap('B 退 A');check('B退A',eq(au,a))
 await shot('b-a');let af=await save('returned-a','save')
 await act('#tool_redo');let br=await snap('回 B');check('回 B',eq(br,b))
 let bf=await save('returned-b');await goto(bf,'streak');await by('streak');await key('ArrowRight');await snap('B重開續編');await save('b-more','save')
 await goto(af,'reef');await by('reef');await key('ArrowLeft');await snap('A重開續編');await save('a-more')
}
jobs['工具鍵盤']=async t=>{
 let {goto,by,act,snap,key,shot,check,save,q,drag,settle}=t
 await goto();await by('reef');await key('ArrowDown');await key('ArrowDown');let base=await snap('移動兩次')
 if(t.m){
 const bbox=await q('#tool_undo').boundingBox();let y=bbox.y+bbox.height/2
 let from=bbox.x+bbox.width/2
 await drag([from,y],[4,y]);await settle();let scroll=await snap('滑動');await shot('swipe')
 check('滑動不執行',scroll.h[0]===base.h[0]&&scroll.shapes.reef.y===base.shapes.reef.y,scroll.h)
 }
 let path=[]
 for(let i=0;i<55;i++){await key('Tab');let active=await t.p.evaluate(()=>document.activeElement.id);path.push(active);if(active==='tool_undo')break}
 let tab=await snap('Tab 歷程',{path});check('Tab 可達',tab.f[0]==='tool_undo',path)
 if(tab.f[0]==='tool_undo'){
 await key('Enter');let one=await snap('Enter 復原');await shot('u')
 await key('Space');let two=await snap('Space 復原')
 await key('Tab');await key('Space');let r=await snap('Tab Space 重做');await key('Enter');let rr=await snap('Enter 重做');await shot('r')
 check('連續鍵盤',[one,two,r,rr].map(s=>s.f[0]).join(' ')==='tool_undo tool_undo tool_redo tool_redo'&&two.h[0]===1&&rr.h[0]===3)
 await key('Escape');let esc=await snap('Esc');await by('reef');await key('ArrowLeft');let moved=await snap('畫布');check('畫布',moved.shapes.reef.x==='9',moved.shapes.reef.x)
 }
 await act('#tool_undo');let u=await snap('指標復原');await act('#tool_redo');let r=await snap('指標重做');check('指標回畫布',u.f[0]==='BODY'&&r.f[0]==='BODY',[u.f,r.f])
 await save('tools')
}
jobs['逐字座標']=async t=>{
 let {goto,act,hit,snap,shot,drag,by,key,field,save,history,check}=t
 await goto();await hit('chorus',1,.37);let a=await snap('原值');await key('ArrowRight');await key('ArrowDown');let ar=await snap('方向鍵');await history('方向鍵')
 let st=await t.pos('chorus',1);await drag(st,[st[0]+21,st[1]+8]);await snap('拖曳');await shot('drag');await history('拖曳')
 await hit('chorus',1,.42);await field('selected_x','41.35','Enter');await snap('改 x');await history('x')
 await hit('chorus',1,.55);await field('selected_y','129.6','Tab');let end=await snap('改 y');await history('y')
 function delta(v){return ['x','y'].map(k=>v.shapes.chorus[k].split(/[ ,]+/).map(Number).map((x,i)=>+(x-a.shapes.chorus[k].split(/[ ,]+/)[i]).toFixed(2)))}
 for(let s of t.log.steps){let d=delta(s);check(s.label+'保留間距',d.every(z=>z.length===4&&new Set(z).size===1),d)}
 await shot('end');let f=await save('coords');await goto(f,'chorus');await hit('chorus',2,.3);await key('ArrowUp');await snap('重開續移');await save('continued','save')
}
jobs['繪圖']=async t=>{
 let {goto,by,act,tap,snap,shot,key,drag,field,history,save,check}=t
 await goto();let box=await t.q('#svgcontent').boundingBox()
 let xy=(x,y)=>[box.x+x,box.y+y]
 await act('#tools_rect');await drag(xy(124,125),xy(175,156));let s=await snap('矩形');await shot('rect');let rect=s.sel[0]
 await act('#tool_line');await drag(xy(99,117),xy(124,162));let line=await snap('線');await shot('line')
 await act('#tool_select');await by('reef');await by('kite',{modifiers:['Shift']});await act('#tool_group_elements');await snap('群組');await shot('group');await act('#tool_ungroup');await snap('解組')
 await tap(...xy(215,158));await by('reef');await field('angle','32.5','Enter');let r=await snap('旋轉');await history('旋轉');await shot('rotate')
 await by('reef');await field('rect_width','46.75');await field('rect_height','21.53');await snap('寬高');let f=await save('drawing');await goto(f,'reef');await by('reef');await key('ArrowUp');await snap('重開續編');await save('again','save')
}
jobs['新增文字']=async t=>{
 let {goto,act,tap,snap,shot,key,type,ime,imeCommit,history,save,check}=t
 await goto();let box=await t.q('#svgcontent').boundingBox()
 await act('#tool_text');await tap(box.x+105,box.y+138);await type('Oakoot');let s=await snap('快速新增')
 await key('ArrowLeft');await key('ArrowLeft');await type('oc');await ime('ㄩㄣ');await imeCommit('雲');let a=await snap('中段與組字')
 await history('雲','Control');await type('Z');await snap('續編');await shot('text');let f=await save('new');await goto(f,'reef');await snap('重開');let id=s.sel[0]
 await act('#tool_text');await t.hit(id,2,.33);await type('NT');await snap('續編');await save('newmore','save')
}
jobs['圖層']=async t=>{
 let {goto,act,snap,shot,key,type}=t
 await goto();await act('#tool_layerView');await shot('layers');await snap('圖層')
 await act('#layer_new');await shot('prompt');console.log(t.w,await t.q('#se-prompt-dialog').evaluate(n=>[...n.shadowRoot.querySelectorAll("input,button")].map(el=>el.id)));await snap('加層')
 await key('Control+a');await type('Tundra');await key('Enter');await snap('完成');await shot('added');await t.save('layer')
}
jobs['整盤刪除']=async t=>{
 let {goto,act,by,snap,shot,key,type,history,save}=t
 await goto();await by('reef');await act('#palette-toggle');await act('#palette-new')
 await act('#palette-name');await key('Control+a');await type('Frost');await act('#palette-save');await snap('建立')
 await act('#palette-edit');await act('#palette-delete');await shot('ask');await snap('確認')
 console.log(t.w,await t.p.evaluate(()=>[...document.querySelectorAll('button[id^=palette]')].filter(n=>n.getClientRects().length).map(n=>[n.id,n.innerText])))
 if(await t.q('#palette-delete').isVisible())await act('#palette-delete')
 await snap('刪除');await history('刪除');await shot('deleted')
}
run('editor',jobs)