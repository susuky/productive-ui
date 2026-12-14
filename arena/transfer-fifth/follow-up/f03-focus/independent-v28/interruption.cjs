const {run}=require('./lab.cjs')
run(async(go,w)=>{
for(let j=0;j<4;j++)await go('menu'+j,async h=>{let {open,act,k,log,loc,download,shot}=h;await open();await act('#main_button');await k.press('Escape');await act('#main_button');let visible=await loc('#tool_save_as').isVisible();await log('reopen',{visible});if(!visible){await shot('miss');await act('#main_button');await log('retry',{visible:await loc('#tool_save_as').isVisible()})}await download(j%2?'#tool_save':'#tool_save_as','received.svg');await k.press('Control+z');await log('undo');await k.press('Control+y');await log('redo')})
for(let name of ['plain','atoms','root'])await go('stale-'+name,async h=>{let {open,hit,k,log,undo,redo,shot}=h;await open();await hit(name,2);await k.press('ArrowRight');await undo();await redo();await hit(name,2);await log('one tap after toolbar');await shot('one');await k.press('ArrowRight');await log('right')})
await go('stale-tool',async h=>{let {open,hit,k,log,act,shot}=h;await open();await hit('plain',3);await act('#tool_select');await hit('plain',3);await log('reselect');await shot('selected')})
await go('menuupstream',async h=>{let {open,act,k,log,loc,shot}=h;await open();await act('#main_button');await k.press('Escape');await act('#main_button');await log('reopen',{visible:await loc('#tool_save_as').isVisible()});await shot('open')},{up:true})
})
