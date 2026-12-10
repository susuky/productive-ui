export default async function(g,command){
 const app=g.apps['recipient-main'],p=app.page;await p.goto('http://127.0.0.1:'+app.port+'/#/overview',{waitUntil:'networkidle'});
 await p.getByRole('button',{name:command.moreName,exact:true}).click();
 const plans=p.getByRole('link',{name:'Plans',exact:true}).filter({visible:true});await plans.click();await p.waitForURL(u=>u.hash.startsWith('#/plans'));await p.waitForLoadState('networkidle');
 const result={control:command.moreName,route:new URL(p.url()).hash,mobileViewport:await p.viewportSize(),plansVisible:await p.locator('#atlas463-plans').isVisible()};
 if(!result.plansVisible)throw Error('Plans route did not render');
 await g.capture('navigation-recovered',p);return result;
}
