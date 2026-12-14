const {wait}=require('./runtime.cjs');
exports.Y23={
load:async({tap,upload},f)=>{await tap('#filesButton');await upload('#importWork',f)},
out:async({tap,dl},f,csv=false)=>{await tap('#filesButton');await dl(csv?'#exportRows':'#exportWork',f)},
basket:async({tap,btn,phone,fill})=>{await tap('#newLoan');await tap(btn(/M-001/));await tap(btn(/T-002/));await tap(btn(/T-003/));if(phone)await tap('#review');await fill('#due','2026-12-21');await fill('textarea','Bench repair')},
commit:async({tap,btn})=>tap(btn(/Check out/)),
ret:async({tap,btn},t)=>tap(btn(new RegExp('Return .*'+t))),
search:async({fill},q)=>fill('#search',q)
};
exports.Y02={...exports.Y23,basket:async({tap,btn,phone,fill})=>{await tap('#newLoan');await tap(btn(/M-001/));await tap(btn(/T-002/));await tap(btn(/T-003/));await tap('#review');await fill('#due','2026-12-21');await fill('textarea','Bench repair')}};
exports.Y16=exports.Y02;
exports.Y07={...exports.Y23,basket:async({tap,btn,phone,fill})=>{await tap('#newLoan');await tap(btn(/M-001/));await tap(btn(/T-002/));await tap(btn(/T-003/));if(phone)await tap('#reviewButton');await fill('#due','2026-12-21');await fill('textarea','Bench repair')}};
