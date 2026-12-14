const {Visit,aliases,launch,sizes,ui,view}=require('./methods.cjs')
launch(aliases,async(open,base)=>{
for(let size of [sizes[0],sizes[2]]){
 for(let filename of ['index.html','guide/index.html']){
 const ctx=await open(...size),p=await ctx.newPage();await p.goto(base+'original/'+filename)
 console.log(filename,size,await view(p),await ui(p));if(size[0]===1440)console.log((await p.locator('body').innerText()).slice(0,800));if(filename==='index.html')console.log((await p.locator('body').ariaSnapshot()).slice(0,1500));await ctx.close()}
}
})
