import {connect,capture,note,fs,evidence} from './review-lib.mjs';
const {page}=await connect();
const measures=[];
async function measure(name){
 const data=await page.evaluate(()=>{
 const e=document.activeElement,r=e.getBoundingClientRect(),s=getComputedStyle(e);
 const x=Math.max(0,Math.min(innerWidth-1,r.x+r.width/2)),y=Math.max(0,Math.min(innerHeight-1,r.y+r.height/2));
 const hit=document.elementFromPoint(x,y);
 return {width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,dpr:devicePixelRatio,visualScale:visualViewport.scale,focus:{tag:e.tagName,label:e.getAttribute('aria-label'),font:s.fontSize,lineHeight:s.lineHeight,outline:s.outline,rect:r.toJSON(),centerPainted:hit===e||e.contains(hit),hit:hit?.tagName}};
 });
 measures.push({name,...data});await capture(page,name);
}
const target=()=>page.getByRole('textbox',{name:'Set 1 Total weight kg',exact:true}).first();
for(const [w,h] of [[1440,900],[390,844],[320,568]]){
 await page.setViewportSize({width:w,height:h});await target().focus();await target().scrollIntoViewIfNeeded();await measure('15-editor-focus-'+w);
}
for(const mode of ['fixed-root-text200','root-text-spacing200']){
 for(const [w,h] of [[1440,900],[390,844],[320,568]]){
  await page.setViewportSize({width:w,height:h});
  await page.evaluate(mode=>{
   window.__reviewStyles=[...document.querySelectorAll('*')].filter(e=>e instanceof HTMLElement).map(e=>[e,e.getAttribute('style'),getComputedStyle(e).fontSize]);
   for(const [e,,font] of window.__reviewStyles){if(e===document.documentElement)continue;e.style.setProperty('font-size',(parseFloat(font)*2)+'px','important');if(mode==='root-text-spacing200'){e.style.setProperty('line-height','1.5','important');e.style.setProperty('letter-spacing','.12em','important');e.style.setProperty('word-spacing','.16em','important');if(e.tagName==='P')e.style.setProperty('margin-bottom','2em','important');}}
   document.documentElement.style.setProperty('font-size',mode==='fixed-root-text200'?'16px':'32px','important');
  },mode);
  await target().focus();await target().scrollIntoViewIfNeeded();await measure('16-'+mode+'-'+w);
  await page.evaluate(()=>{for(const [e,style] of window.__reviewStyles)if(style===null)e.removeAttribute('style');else e.setAttribute('style',style);delete window.__reviewStyles;});
 }
}
for(const [w,h] of [[1440,900],[390,844],[320,568]]){
 await page.setViewportSize({width:w,height:h});await page.evaluate(()=>scrollTo(0,0));
 const b=page.getByRole('button',{name:'More actions',exact:true});await b.click();await page.keyboard.press('Tab');await measure('17-menu-focus-'+w);await b.click();
}
note('17-paint-measurements',measures);
process.exit(0);
