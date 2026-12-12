const run=require('./runner.cjs'),fs=require('fs')
run(async ({page,context,ss,errors})=>{
 const out=process.argv[2]||'tap';fs.mkdirSync(out)
 for(const mode of ['coordinates','locator'])for(const [w,h] of [[320,480],[390,844]]){
 const ctx=await context(w,h,true),p=await page(ctx),b=(name)=>p.getByRole('button',{name}),note=b(/^Edit notes for Chairs/),row=p.getByRole('article').filter({has:p.getByRole('heading',{name:/^Chairs/})}),close=b(/^Close notes/),header=b(/^Resume 1/);
 const id=mode+'-'+w;
 const loc=async l=>{if(mode==='locator')return l.tap();const {x,y,width,height}=await l.boundingBox();await p.touchscreen.tap(x+width/2,y+height/2)}
 const rec=async step=>console.log(id,step,await row.evaluate(el=>[scrollY,el.getBoundingClientRect().y,document.activeElement.getAttribute('aria-label')||document.activeElement.tagName]))
 await row.evaluate(el=>el.scrollIntoView({block:'center'}));await p.waitForTimeout(500);await loc(b(/^Notes for Chairs/));await p.waitForTimeout(300);await loc(note);await p.getByRole('textbox',{name:'Handover notes'}).fill('HOLD\n跨頁測試');await loc(close);await p.waitForTimeout(400);await rec('before')
 await loc(header);await rec('opened');await loc(close);await rec('just-closed');await p.waitForTimeout(500);await rec('settled');await ss(p,out+'/'+id)
 await ctx.close()
 }
 console.log('END timing',errors)
})
