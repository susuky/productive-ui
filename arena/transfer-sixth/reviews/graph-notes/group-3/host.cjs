const {run,src,origin}=require('./common.cjs')
run(process.argv[2]||'host-replay',async t=>{
 t.upstream=!!process.env.UPSTREAM;t.report.requests=[]
 await t.init(origin+'/site/index.html',t.upstream?'original':'host');if(!t.upstream)await t.example()
 const original=await t.shot('01-original')
 await t.toDot()
 await t.act('#editor .ace_scroller',{x:20,y:25});await t.key('Control+Home');await t.type('// native undo\n');await t.pause(540)
 await t.shot('02-typed');await t.key('Control+z');await t.pause(520);await t.shot('03-undo')
 await t.key('Control+Shift+z');await t.pause(520);await t.shot('04-redo')
 await t.key('Control+z');await t.pause(520);await t.shot('05-restored')
 await t.key('Control+f');await t.pause(370);await t.shot('06-ctrl-f')
 if(!await t.seen('.ace_search input')&&!t.upstream){t.report.firstFailures.push('Ctrl+F');await t.act('button[title="Find"],button[title="Search"]');await t.pause(280)}
 if(await t.seen('.ace_search input')){await t.key('Control+a');await t.type('cluster_1');await t.key('Enter');await t.pause();await t.shot('07-find');await t.key('Escape')}
 if(t.upstream)await t.key('Control+,');else await t.act('button[title="Editor settings"]')
 await t.pause(620);await t.shot('08-settings')
 t.report.settings=await t.p.locator('#ace_settingsmenu select').evaluateAll(els=>els.map(el=>[el.id,el.getAttribute('name'),el.options.length,el.value,[...el.options].map(o=>o.value).slice(0,8)]))

 if(!await t.seen('#ace_settingsmenu')){t.report.firstFailures.push('no settings via shortcut');return}
 await t.act(t.p.locator('#ace_settingsmenu').getByText('Emacs',{exact:true}));await t.pause(470);await t.shot('09-emacs')
 await t.key('Escape');await t.pause(280)
 if(await t.seen('#ace_settingsmenu'))await t.act('#ace_settingsmenu button[aria-label=Close],#ace_settingsmenu button:has-text("Close")')
 await t.act('#editor .ace_scroller',{x:25,y:9});await t.key('Control+e');await t.shot('10-emacs-end')
 await t.key('Control+a');await t.shot('11-emacs-line-start')
 await t.type('// mode test\n');await t.pause(600);await t.shot('12-emacs-typed')
})
