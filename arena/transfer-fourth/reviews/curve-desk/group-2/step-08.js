globalThis.readInView=async (s,l,margin=70)=>{
 const h=s.size[1]
 for(let i=0;i<12;i++){
 const b=await l.boundingBox()
 if(!b)throw Error('無法讀取可見目標')
 if(b.y>=margin&&b.y+b.height<h-6)return
 await swipe(s,b.y<margin?Math.min(-140,b.y-margin-65):Math.max(140,b.y+b.height-h+75))
 }
 throw Error('滑動後未到達 '+await l.ariaSnapshot())
}
globalThis.showResults=async(s,stage)=>{
 if(['V11','V17'].includes(s.alias)){await jump(s,'未知樣本')}
 else await readInView(s,rb(s,/u03/,'row'),0)
 await snap(s,stage)
}
await batch(s=>s.phone&&s.role==='receive',async s=>{
 const {page,name,alias:a}=s
 await snap(s,'received-settled')
 if(a==='V04'&&s.size[1]<700)await swipe(s,235)
 if(a==='V11')await jump(s,'標準品')
 if(a==='V22')await readInView(s,editor(s,'s3'),12)
 await snap(s,'next-edit')
 if(a==='V17'){
   await btn(s,'修正 s3 反應值')
   const focusBefore=await focusInfo(s)
   await page.keyboard.type('0.70',{delay:48});await pause(115)
   log({name,stage:'reverse',id:'s3',action:'type',value:'0.70',focusBefore,focusAfter:await focusInfo(s)})
   await snap(s,'reverse-first-input')
   await commitEdit(s,'reverse')
 }else await edit(s,'s3','0.70','reverse')
 await snap(s,'reverse')
 await showResults(s,'reverse-results')
})
