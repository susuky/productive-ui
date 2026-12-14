require('./browser.cjs')(async ({newPage,origin})=>{
 const p=await newPage(320)
 await p.goto(origin+'/site/')
 await p.locator('#db-name.ready').waitFor()
 const e=p.locator('#editor')
 for(const mode of ['true','plaintext-only']){
  await e.evaluate((el,m)=>el.contentEditable=m,mode)
  for(const str of ["a\nb","a\n\nb","a\n","a\n\n","a\n\n\n","  -- Hello \nSELECT '木刻 <b> & #3' AS title;  \n\n",'']){
   await e.evaluate(el=>el.textContent="");await e.fill(str)
   console.log(mode,JSON.stringify([str,...await e.evaluate(el=>[el.innerText,el.textContent,el.innerHTML])]))
  }
 }
})
