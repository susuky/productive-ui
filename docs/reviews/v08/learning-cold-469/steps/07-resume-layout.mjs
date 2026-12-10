export default async function(g,command){
 const app=g.apps['b-custom-complete'],p=app.page,block=p.locator('[data-overview-block=timeline]');
 const summary=block.locator('.overview-block-options>summary');if(await summary.getAttribute('aria-label')!==command.adjustName)throw Error('Observed disclosure label differs');await summary.click();await block.getByRole('button',{name:'Move later',exact:true}).click();
 await p.getByRole('button',{name:'Done',exact:true}).click();await p.getByRole('button',{name:'Edit overview layout',exact:true}).waitFor({state:'visible'});await p.reload({waitUntil:'networkidle'});
 const order=await p.locator('[data-overview-block-grid]>.overview-layout-block').evaluateAll(es=>es.map(e=>e.dataset.overviewBlock)),defaultComposition=await p.locator('[data-overview-block-grid]').getAttribute('data-atlas-default-layout');
 if(defaultComposition!==null||order[1]!=='strength'||order[2]!=='timeline')throw Error('Saved native custom order differs');
 await g.capture('layout-recovered',p);return {control:command.adjustName,order,defaultComposition,reloaded:true};
}
