const {run,origin}=require('./common.cjs')
run(process.argv[2]||'keys-replay',async t=>{
 t.upstream=!!process.env.UPSTREAM;t.report.requests=[]
 await t.init(origin+'/site/index.html',t.upstream?'original':'host')
 await t.toDot();await t.act('#editor .ace_scroller',{x:22,y:10});await t.pause(290)
 await t.key('Control+Comma');await t.pause(600);await t.shot('01-shortcut')
 if(!await t.seen('#ace_settingsmenu')){
  t.report.firstFailures.push('Control+Comma did not open settings');await t.key('Control+,');await t.pause(590);await t.shot('02-ctrl-comma')
 }
 if(await t.seen('#ace_settingsmenu')){
  await t.act(t.p.locator('#ace_settingsmenu').getByText('Emacs',{exact:true}));await t.pause(450);await t.key('Escape');await t.pause()
  await t.act('#editor .ace_scroller',{x:26,y:9});await t.key('Control+e');await t.shot('03-end')
  await t.key('Control+a');await t.shot('04-home')
 }
})
