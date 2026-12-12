const {run,snapshot,shot,write,btn,log,dest}=require('./driver.cjs')
run(async({context,page})=>{const c=await context(), p=await page(c)
const show=async (tag)=>{const s=await snapshot(p,tag);console.log(s.slice(s.indexOf('link "MIT"')+5)||s)}
for(const [w,h] of [[390,844],[320,480]]){const pc=await page(await context(w,h))
await snapshot(pc,w+'-initial')
const tap=async l=>{await l.scrollIntoViewIfNeeded();const b=await l.boundingBox();const x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);console.log(w,x,y);await pc.touchscreen.tap(x,y)}
await tap(btn(pc,/^Edit Chairs/))
await snapshot(pc,w+'-initial-edit')
console.log(w,(await pc.locator('body').ariaSnapshot()).slice(-1050))
await tap(pc.getByText('Session details & notes',{exact:true}));await snapshot(pc,w+'-initial-expanded')
}

})
