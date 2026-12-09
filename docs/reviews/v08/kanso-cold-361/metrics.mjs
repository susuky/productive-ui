import fs from 'node:fs';
export async function captureState(page,name,base) {
 const measured=await page.evaluate(()=>{
  const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,fontSize:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight}};
  const editor=rect('[aria-label="筆記內容"]');
  return {viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,visualScale:visualViewport?.scale,scrollWidth:document.documentElement.scrollWidth},rootFont:getComputedStyle(document.documentElement).fontSize,workspace:rect('.note-workspace'),title:rect('.document-title'),editor,firstTextAvailableHeight:editor?Math.max(0,innerHeight-Math.max(0,editor.y)):null,visibleControls:[...document.querySelectorAll('button,a,input,select')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&r.top<innerHeight&&r.bottom>0}).map(e=>{const r=e.getBoundingClientRect();return {name:e.getAttribute('aria-label')||e.textContent?.trim(),x:r.x,y:r.y,w:r.width,h:r.height}})};
 });
 await page.screenshot({path:base+'/screens/'+name+'.jpg',quality:86});
 fs.writeFileSync(base+'/'+name+'.json',JSON.stringify(measured,null,2));return measured;
}