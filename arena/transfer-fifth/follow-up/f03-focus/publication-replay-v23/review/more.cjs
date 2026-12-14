const {run}=require('./run.cjs'),{enter,events}=require('./touch.cjs')
run('more',async a=>{
 await a.open();await events(a);const s=async label=>{await a.settle();return a.state(label,'foam')}
 await enter(a,'foam');await a.keys('Home','ArrowRight','Shift+ArrowRight','Shift+ArrowRight');await s('forward')
 await a.ime('ㄒ');await a.ime('');await s('cancel-forward');await a.ime('ㄌㄢ');await a.commit('藍');await s('submit');await a.keys('Meta+z');await s('metaUndo');await a.keys('Meta+y');await s('metaRedo');await a.keys('Meta+z','Meta+Shift+z');await s('metaShiftRedo')
 await a.keys('Escape','Meta+z');await s('canvasMetaUndo');await a.keys('Meta+y');await s('canvasMetaRedo');await a.keys('Meta+z','Meta+Shift+z');await s('canvasMetaShiftRedo')
 await a.keys('Control+z');await s('canvasCtrlUndo');await a.keys('Control+y');await s('canvasCtrlRedo');await a.keys('Control+z','Control+Shift+z');await s('canvasCtrlShiftRedo')
 await enter(a,'foam');await a.keys('End','ArrowLeft','Shift+ArrowLeft');await s('rev');await a.type('O');await s('same');await a.keys('Home','ArrowRight','Delete');await s('delete');await a.keys('Control+z');await a.type('Pr');await s('resume')
 await a.keys('Escape');await a.pick('ice');await a.pick('sun',true);await a.keys('Control+g');await a.settle();await a.state('group');await a.keys('Control+Shift+g');await a.settle();await a.state('ungroup')
 await a.ui('se-text#sidepanel_handle');await a.ui('#layer_new');await a.settle();await a.shot('newlayer')
 if(a.w===1440)console.log('prompt',await a.p.locator('input:visible').evaluateAll(els=>els.map(d=>d.outerHTML.slice(0,85)).slice(-10)))
 await a.keys('Control+a');await a.type('Reef '+a.w);await a.keys('Enter');await a.settle();await a.state('layer');await a.shot('after');await a.ui('se-text#sidepanel_handle');await a.save('new')
})
