require('./runner.cjs')(async({page,context,ss,tree})=>{
 for(const [w,h] of [[390,844],[320,480]]){
 const p=await page(await context(w,h,true)),b=name=>p.getByRole('button',{name}),row=p.getByRole('article').filter({has:p.getByRole('heading',{name:/Chairs/})});
 await row.evaluate(el=>el.scrollIntoView({block:'center'}));await ss(p,'opening'+w);await tree(p,row);
 await b(/^Notes for Chairs/).tap();await ss(p,"expanded"+w);await tree(p,row);
 await b(/^Edit notes for Chairs/).tap();await p.getByRole('textbox').last().fill('HOLD\n先留一張便箋。\n還在等下一位。');await ss(p,'note'+w); await b(/^Close notes/).tap();await ss(p,'hold'+w);await tree(p,p.getByRole('banner'))
 await b(/^Edit Chairs/).tap();await tree(p,p.getByRole('dialog'));await ss(p,'time'+w);
 }
})
