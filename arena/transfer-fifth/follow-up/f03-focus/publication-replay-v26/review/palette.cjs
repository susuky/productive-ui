const {run}=require('./kit.cjs')
const data=['#2C8261','#CB3158','#493CF0'],newColor='#0D87B3'
async function change(t,css,text){await t.act(css);await t.key('Control+a');await t.type(text)}
async function palette(t,name='Sea knots'){
 await t.act('#palette-toggle');await t.act('#palette-new')
 await change(t,'#palette-name',name)
 for(let i=0;i<data.length;i++){if(i)await t.act('#palette-add');await change(t,'[aria-label="Hex color '+(i+1)+'"]',data[i])}
 await t.shot('new');await t.act('#palette-save')
}
async function apply(t,color=data[0]){await t.act('[data-color="'+color+'"]')}
async function transfer(t,file){
 const [ch]=await Promise.all([t.p.waitForEvent('filechooser'),t.act('#palette-import')]);await ch.setFiles(file);await t.settle()
}
function props(a){let r=a.shapes;return [a.palette,a.name,r.reef.x,r.reef.fillCSS,r.kite.fillCSS]}
let jobs={}
jobs['交錯']=async t=>{
 const {goto,act,by,shot,snap,key,save,history,check,settle,q}=t
 await goto();await by('reef')
 let sequence=[]
 async function record(k){let s=await snap(k);sequence.push(props(s))}
 await record('起點')
 await palette(t);await record('新增');let first=await save('first','json')
 await apply(t);await record('填色')
 await by('reef');await key('ArrowRight');await record('移動')
 await act('#palette-edit');await change(t,'#palette-name','Harbor blues');await act('#palette-save');await record('改名')
 await act('#palette-edit');await change(t,'[aria-label="Hex color 2"]',newColor);await act('#palette-save');await record('改色')
 await act('#palette-edit');await act('[aria-label="Move color 3 up"]');await act('#palette-save');await record('排序')
 await by('kite');await apply(t,data[2]);await record('路徑填色')
 await act('#palette-edit');await act('[aria-label="Remove color 1"]');await act('#palette-save');await record('刪色')
 await act('#palette-edit');await shot('controls');console.log('edit',t.w,await t.p.evaluate(()=>[...document.querySelectorAll('button[id^=palette]')].filter(n=>n.getClientRects().length).map(n=>n.id)))
 await act('#palette-save');let s=await snap('無修改');check('無修改歷史',s.h[0]===sequence.length,s.h)
 let second=await save('harbor','json');await transfer(t,first);await record('匯入原版');await transfer(t,first);await record('同名匯入');await shot('duplicate')
 let n=t.log.steps.at(-1).h[0]-1
 for(let i=n-1;i>=0;i--){
  await act('#tool_undo');let a=await snap('退'+i)
  let r=props(a);check('退'+i,JSON.stringify(r)===JSON.stringify(sequence[i]),r,sequence[i])
 }
 for(let i=1;i<=n;i++){
  await act('#tool_redo');let a=await snap('進'+i)
  let r=props(a);check('進'+i,JSON.stringify(r)===JSON.stringify(sequence[i]),r,sequence[i])
 }
 await shot('redo');let file=await save('redo')
 await goto(file,'reef',undefined,true);await act('#palette-toggle');await snap('同環境重開');await shot('return')
 await goto('lagoon.svg','reef');await act('#palette-toggle');await transfer(t,second);await snap('全新匯入')
 await by('reef');await apply(t,newColor);await snap('匯入填色');await shot('fresh')
 let f=await save('fresh');await goto(f,'reef');await snap('匯入的另存重開');await by('reef');await key('ArrowDown');await snap('續編');await save('more','save')
}
for(const mode of ['multi','shift']){
 jobs[mode]=async t=>{
 let {goto,act,hit,by,shot,key,check,snap,save,history}=t
 await goto();await palette(t,'Saffron ink')
 await by('red');let single=await snap('單選文字');await apply(t);await snap('單文字套色');await shot('single');await history('單文字');await act('#tool_undo')
 await by('reef');if(mode==='multi')await act('#palette-multi')
 let ids=['reef']
 const select=async (child,id)=>{await by(child,mode==='shift'?{modifiers:['Shift']}:{});let s=await snap('點'+child);if(ids.includes(id))ids.splice(ids.indexOf(id),1);else ids.push(id);check('點'+child,JSON.stringify(s.sel)===JSON.stringify(ids.sort()),s.sel,ids.slice())}
 await select('copper','lamp');await select('pink','rise');await select('kite','kite');await shot('all')
 await select('bead','lamp');await select('red','rise');await select('kite','kite');await snap('排除後')
 await apply(t,data[1]);let a=await snap('排除上色');check('排除',a.shapes.reef.fillCSS==='rgb(203, 49, 88)'&&a.shapes.red.fillCSS===single.shapes.red.fillCSS&&a.shapes.kite.fillCSS===single.shapes.kite.fillCSS&&a.shapes.bead.fillCSS===single.shapes.bead.fillCSS,a.sel)
 await select('copper','lamp');await select('green','wake');await select('red','rise');await select('kite','kite')
 await apply(t,data[2]);let s=await snap('全選上色');await shot('all-painted')
 function test(a,where){for(let id of ['reef','copper','bead','red','pink','tree','green','kite']){
 let v=a.shapes[id],old=single.shapes[id];check(where+id,v.fillCSS==='rgb(73, 60, 240)'&&v.strokeCSS===old.strokeCSS&&v.txt===old.txt,[v.fillCSS,v.strokeCSS,v.txt])}}
 test(s,'套色')
 let [u,r]=await history('全選');await shot('redone');test(r,'重做')
 for(let id of ['copper','bead','red','pink','tree','green','kite'])check('還原'+id,u.shapes[id].fillCSS===single.shapes[id].fillCSS,u.shapes[id].fillCSS)
 let f=await save('painted');await goto(f,'reef');let v=await snap('開啟');test(v,'重開')
 await act('#tool_text');await hit('pink',2,.72);await typeMore(t);await snap('編輯重開文字');await save('continued','save')
 }}
async function typeMore(t){await t.type('U');await t.key('Control+z');await t.key('Control+y')}
jobs['跨命令']=async t=>{
 const {goto,act,hit,by,snap,key,history,check,save}=t
 await goto();await by('reef');await key('ArrowRight');await palette(t);await act('#palette-toggle')
 await act('#tool_text');await hit('drift',2,.42);await key('Shift+ArrowRight');let s=await snap('選字')
 for(let k of ['z','z','y','y']){await key('Control+'+k);let a=await snap(k)
 check('保留選區'+k,JSON.stringify(a.t)===JSON.stringify(s.t),a.t,s.t)}
 await t.type('Q');await snap('續編');await save('mixed')}
run('palette',jobs)