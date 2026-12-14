import {api,sizes,serve,paste,shot,ready} from './run.mjs';
const prefix=process.argv[2]||'first';
await serve(async open=>{
 const pages=await Promise.all(sizes.map(open));
 await Promise.all(pages.map(ready));
 for (const [i,p] of pages.entries()) {
  const width=sizes[i].width;
  const go=(loc)=>i ? loc.tap() : loc.click();
  try {
    if(!i){
     await p.getByTestId('tool-text').click();await p.mouse.click(570,405);
    }
    await paste(p,api);
    await go(p.getByTestId('export-button'));
    await p.locator('#export-panel svg').waitFor();
    await shot(p,prefix+'-'+width);
    console.log('fit',width, await p.evaluate(()=>[...document.querySelectorAll('svg,svg g,#export-panel, #export-panel button, [role="region"]')].map(el=>[el.tagName==='BUTTON'?el.textContent:el.tagName,...['x','y','width','height'].map(k=>Math.round(el.getBoundingClientRect()[k])),el.scrollWidth,el.scrollHeight])));
    if(i===1){await go(p.getByRole('button',{name:/^wrap:/}));await shot(p,prefix+'-options')}
  }catch(e){console.error('failure',width,e.message);await shot(p,prefix+'-error-'+width)}
 }
});
