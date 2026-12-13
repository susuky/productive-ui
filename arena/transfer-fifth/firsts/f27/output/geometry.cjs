require('./browser.cjs')(async ({page,width,tap,grab})=>{
 const stats=async(sel)=>console.log(width,sel,await page.locator(sel).first().evaluate(el=>{let info=[];while(el&&el.tagName!=='BODY'){const b=el.getBoundingClientRect(),s=getComputedStyle(el);info.push([el.tagName,el.id,b.x,b.width,el.scrollWidth,s.minWidth,s.maxWidth,s.display,s.position]);el=el.parentElement||el.getRootNode().host}return info}))
 await stats('#se-storage-pref');await stats('#notificationNote')
 await tap('#storage_ok');await page.waitForTimeout(240)
 await tap('#palette #toggle')
 await stats('#palette #new')
 await page.keyboard.press('Escape')
 console.log('tab order')
 for(let i=0;i<14;i++){await page.keyboard.press('Tab');console.log(await page.evaluate(()=>{let el=document.activeElement;const ret=[];while(el){ret.push(el.tagName+'.'+el.id);el=el.shadowRoot?.activeElement}return ret.join('>')}))}
},[[320,480]])
