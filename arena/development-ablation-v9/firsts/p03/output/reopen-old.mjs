import {run} from './session.mjs';
import assert from 'node:assert/strict';
let folder = 'input/product';
await run({toString:()=>folder},async open=>{
for(const width of [320,390,1440]) {
 folder='input/product';
 const {act,snap,p,ctx}=await open(width);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+new URL('.',location.href).pathname)));
 if(width<900) await act('#switch');
 await p.fill('#query','12.5');
 await act('[data-choose="C-018"]');
 await act('#go');
 await act('.liveTop .edit');
 await p.fill('#note','Rehearsal change.\n待全暗。');
 await p.selectOption('#position','17');
 await act('#editor .primary');
 const saved=await state();
 assert.equal(saved.cues[17].id,'C-019');
 await snap('pre-upgrade');
 folder='site';
 await p.reload();await p.waitForSelector('#goTarget:attached'.replace(':attached',''),{state:'attached'});
 await p.waitForSelector('#go:enabled');
 assert.deepEqual(await state(),saved);
 await snap('reopened-original');
 await act('#undo');
 const restored=await state();
 assert.equal(restored.cues[17].id,'C-018');assert.equal(restored.cues[18].note,'Stop, not a new track.');
 await act('#undo');assert.equal((await state()).nextCueId,'C-018');
 await act('.liveTop .edit');
 await p.fill('#action','A draft with an accented é.');
 await p.setViewportSize(width===1440?{width:390,height:640}:{width:1440,height:900});
 assert.equal(await p.inputValue('#action'),'A draft with an accented é.');
 await p.setViewportSize({width,height:({320:480,390:640,1440:900})[width]});
 await act('#editor .dialogBottom [data-close]');assert.equal((await state()).cues[17].action,'Warm crossfade over 8 seconds');
 console.log('PASS',width,'original persisted show and history reopened on same path, undo move+edit, undo call, draft maintained across resize, cancel');
 await ctx.close();
}
});
