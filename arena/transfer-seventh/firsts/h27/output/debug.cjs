const run=require('./host.cjs')
const {openFile,state,paint,shot,pixels}=require('./check.cjs')
run(async({visit,fixtures})=>{
 for(const dir of ['site','input/product']){
 const s=await visit(1440,dir)
 s.page.on('filechooser',async f=>console.log('filechooser'))
 for(const k of ['Tab','ArrowDown','ArrowDown','ArrowRight','Enter']){
  await s.page.keyboard.press(k)
  console.log(k,await s.page.evaluate(()=>[document.activeElement.id,document.activeElement.textContent.trim().slice(0,40),[...document.querySelectorAll('.menu_dropdown')].map(node=>node.getAttribute('aria-labelledby')),State.action_history_index]))
 }
 const m=await visit(320,dir)
 await openFile(m,fixtures+'/harbor-draft.json')
 await paint(m,.24)
 const a=await state(m),png=await shot(m)
 await m.press('#undo_button')
 if(dir==='site') await m.press('#redo_button')
 else {await m.press('#main_menu_0_1');await m.press('#main_menu_1_1')}
 await m.page.waitForTimeout(300)
 const b=await state(m),out=await shot(m)
 console.log('redo',a.index,b.index,a.selected,b.selected,a.history,b.history)
 console.log(a.doc.split('\n').filter((v,i)=>v!==b.doc.split('\n')[i]).slice(0,5).map(v=>v.slice(0,120)),b.doc.split('\n').filter((v,i)=>v!==a.doc.split('\n')[i]).slice(0,5).map(v=>v.slice(0,120)))
 await pixels(m,out,png,png,0,'redo vs initial')
 }
}).catch(e=>console.error(e))
