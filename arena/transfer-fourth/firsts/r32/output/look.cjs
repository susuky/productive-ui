require('./harness.cjs')(async({newPage,snap,url})=>{
 await Promise.all([[1366,768],[390,844],[320,568]].map(async([w,h])=>{
   const p=await newPage(w,h);await p.goto(url);await snap(p,'empty'+w)
   await p.locator('#sample').click();await p.waitForSelector('#editor');await snap(p,'sample'+w)
   if(w<760){await p.locator('#close').click();await snap(p,'list'+w)}
   await p.locator('#home').click();await snap(p,'fit'+w);
   console.log(w, await p.evaluate(()=>({zoom:venueMap.getZoom(),view:venueMap.getCenter(),active:document.activeElement.id,errors: Array.from(document.querySelectorAll('body,main,#map,aside,#editor,#records')).map(x=>[x.id||x.tagName,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight])})))
 }))
})
