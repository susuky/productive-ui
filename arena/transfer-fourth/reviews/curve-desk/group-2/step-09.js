globalThis.fitView=async (s,stage)=>{
 const a=s.alias
 if(a==='V11'||a==='V17')await jump(s,a==='V11'?'校正曲線':'擬合圖')
 else {
   const h=rb(s,a==='V22'?'校正曲線':'線性擬合','heading')
   await readInView(s,h,5)
   if((await h.boundingBox()).y>s.size[1]-130)await swipe(s,210)
 }
 await snap(s,stage)
}
globalThis.inclusionCycle=async s=>{
 await jump(s,'標準品')
 await toggle(s)
 await snap(s,'included-again')
 await fitView(s,'six-fit')
 await showResults(s,'six-results')
 await jump(s,'標準品')
 await toggle(s)
 await snap(s,'excluded-again')
 await fitView(s,'five-fit')
 await showResults(s,'five-results')
 await pairDownload(s)
}
await batch(s=>s.phone&&s.role==='receive',inclusionCycle)
