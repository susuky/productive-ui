const {fs, path, dir, entries,sizes, wait, input, save, start, open, aria, shot}=require('./base.cjs')
const btn = (p,name)=>p.getByRole('button',{name})
async function tap(p,l){if(p.viewportSize().width<500)await l.tap();else{await l.focus();await p.keyboard.press('Enter')}}
async function imp(p,file=input){
 const f=p.waitForEvent('filechooser',{timeout:3500})
 await tap(p,btn(p,/匯入/).first())
 await (await f).setFiles(file);await wait(p,500)
}
module.exports={btn,tap,imp}
if(require.main===module)start(async b=>{
for(let {alias:a} of entries){
 let p=await open(b,a,sizes[1])
 try {await imp(p)}catch(e){console.log(e.message)}
 await shot(p,'explore/'+a+'-import')
 console.log(a,await aria(p)); await p.context().close()
}
})
