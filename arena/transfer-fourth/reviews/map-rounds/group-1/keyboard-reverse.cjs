const {open,snap,run,settle}=require('./base.cjs')
const {start,record,visibleFocus}=require('./actions.cjs')
run(async b=>{
 const a='V15',p=await open(b,a),d='keyboard/'+a+'-reverse',x={a,p,d,i:0}
 await start(x)
 for(let j=0;j<31;j++){
  const focus=(await visibleFocus(p)).split('\n')[0]
  record(x,{step:j,focus});console.log(j,focus)
  if(focus.includes('共用展示架')){await p.keyboard.press('Enter');await snap(p,d+'/opened');break}
  const key=/^\- button "0\d .*?(西側|東側|電源)/.test(focus)?'ArrowDown':'Shift+Tab'
  await p.keyboard.press(key)
  await p.waitForTimeout(160)
 }
})
