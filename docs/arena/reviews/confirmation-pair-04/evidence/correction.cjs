const fs=require('node:fs');
require('./operate.cjs')(async({id,p,side,touch,dir,act,snap,aria,log,btn,role,download,keyboard,pause,browser,url,opts})=>{
 const a=side==='A';const hit=async el=>await act(el,touch?null:'Enter');
 if(touch&&a)await hit(btn(/^Next up Seven Sisters/));await hit(btn(/^Skip/));await snap('skip-first');
 if(a)await hit(btn(/^Undo skip/));await hit(btn(/^(Mark observed|Observed)/));await snap('changed-result');
 log.push('corrected status',(await aria()).split('\n').filter(l=>/button "0?1 Seven|button "Next/.test(l)));
 const next=btn(/^Next.*869/).last();await hit(next);await snap('next-target');log.push('current note',(await aria()).split('\n').filter(l=>/textbox "Notes/.test(l)))
})
