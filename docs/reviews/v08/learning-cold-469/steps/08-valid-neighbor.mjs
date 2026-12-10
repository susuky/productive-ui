export default async function(g){
 const app=g.apps['recipient-main'],p=app.page;await p.setViewportSize({width:1440,height:900});
 const today=p.getByRole('link',{name:'Today',exact:true}).first();await today.click();await p.waitForURL(u=>u.hash==='#/overview');await p.locator('#atlas463-today').waitFor({state:'visible'});
 const navigation={action:'Desktop Plans → Today',route:new URL(p.url()).hash,visible:await p.locator('#atlas463-today').isVisible()};
 const custom=g.apps['b-custom-complete'].page;await custom.getByRole('button',{name:'Edit overview layout',exact:true}).click();
 const block=custom.locator('[data-overview-block=timeline]');await block.locator('.overview-block-options>summary').click();await block.getByRole('button',{name:'Move earlier',exact:true}).click();
 await custom.getByRole('button',{name:'Done',exact:true}).click();await custom.getByRole('button',{name:'Edit overview layout',exact:true}).waitFor({state:'visible'});await custom.reload({waitUntil:'networkidle'});
 const order=await custom.locator('[data-overview-block-grid]>.overview-layout-block').evaluateAll(es=>es.map(e=>e.dataset.overviewBlock));
 if(!navigation.visible||order[1]!=='timeline'||order[2]!=='strength')throw Error('Valid neighboring operation failed');
 await g.capture('valid-neighbor-navigation',p);await g.capture('valid-neighbor-layout',custom);
 return {navigation,layout:{action:'Move earlier → Done → reload',order},passed:true};
}
