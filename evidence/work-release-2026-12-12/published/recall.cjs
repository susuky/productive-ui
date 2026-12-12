require('./run.cjs')('recall',async({p,ctx,dir,mob,width,events,L,act,fill,wait,ev,save,shot,dl,go,offline,log})=>{
await go('/apps/recall/');await shot('welcome');
const a=s=>'[data-action='+s+']',status=async()=>{await wait(80);const state=await ev(()=>JSON.parse(localStorage.getItem('recall.workspace.v1')));let d=state.decks[0];return [d.queue,d.revealed,d.cards.map(c=>[c.front,c.back,c.due])]};
await act(a('csv'));await fill('#csv-name','Morning walk');await fill('#csv-source','question,answer\nle ciel,"the sky\n天空"\nle lac,"the lake\n湖面"\nla pluie,"rain\n下雨"');await wait();await p.reload();await wait();log.draft=[await L('#csv-name').inputValue(),await L('#header').isChecked()];await act('#panel button.primary');await shot('csv');await act('#panel button.primary');await shot('first');log.created=await status();await act('.question');await shot('reveal');
const check=()=>ev(()=>Object.fromEntries(['.term','.meaning','.ratings','[data-action=again]','[data-action=known]'].map(s=>{let e=document.querySelector(s),r=e.getBoundingClientRect();return [s,[r.y,r.bottom,e.clientHeight,e.scrollHeight,getComputedStyle(e).fontSize]]})));
log.fit=await check();await act(a('again'));await shot('after-again');log.again=await status();
await act(a('edit'));await fill('#back','the lake\n湖');await act('#panel button.primary');await shot('corrected');
if(mob)await act('.question');else await p.keyboard.press('Space');await wait();await shot('revealed-after-correction');
if(mob)await act(a('known'));else await p.keyboard.press('2');log.known=await status();
if(mob)await act(a('undo'));else await p.keyboard.press('Control+z');await shot('undo');log.undo=await status();await offline();await shot('offline');log.reloaded=await status();
await act(a('known'));await act('.question');await act(a('known'));await shot('again-return');log.repeated=await status();
await act('.question');await act(a('known'));await shot('done');log.done=await status();await act(a('language'));await shot('done-zh');await act(a('backup'));await shot('backup');log.bak=await L('#panel button').evaluateAll(ns=>ns.map(n=>[n.dataset.action,n.innerText]));if(await L(a('export')).count())await dl(a('export'),'backup')
})
