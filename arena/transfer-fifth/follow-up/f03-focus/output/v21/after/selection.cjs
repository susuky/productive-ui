const {suite}=require('./support.cjs')
async function check(g,shift=false,trio=false){
 const {p,click,snap,shot,log,save,transfer,hist}=g
 await click('#palette-toggle');if(!shift)await click('#palette-multi')
 const inspect=async name=>{
  const visible=await p.evaluate(()=>({scope:document.querySelector('#palette-scope').innerText,boxes:[...document.querySelectorAll('[id^=selectedBox]')].filter(e=>e.getBoundingClientRect().width&&getComputedStyle(e).visibility!=='hidden').map(e=>{let b=e.getBoundingClientRect();return [e.id,b.x,b.y,b.width,b.height]}),swatchDisabled:document.querySelector('#palette-swatches button').disabled}))
  log('visible-'+name,visible);await snap(name)
 }
 const step=async (s,i)=>{if(shift&&i)await p.keyboard.down('Shift');await click(s);if(shift&&i)await p.keyboard.up('Shift');await inspect('pick'+i+s)}
 for(const [i,s] of (trio?['#sail','#north','#kite','#moon','#south']:['#mast','#barge','#mast']).entries())await step(s,i)
 await p.waitForTimeout(750)
 await inspect('after-rest');await shot('one')
 await click('#palette-swatches button:nth-child(2)');await inspect('painted');await shot('painted')
 await hist();await snap('undo');await hist(true);await snap('redo');const f=await save('after')
 await transfer(f,async n=>{await n.snap('fresh')})
 if(!trio){await step('#barge',6);await step('#barge',7);await p.waitForTimeout(600);await inspect('empty');await shot('empty')}
}
async function normal(g){await check(g)}
async function shifted(g){await check(g,true)}
async function mixed(g){await check(g,false,true)}
async function mixedShift(g){await check(g,true,true)}
suite({normal,shifted,mixed,mixedShift})

