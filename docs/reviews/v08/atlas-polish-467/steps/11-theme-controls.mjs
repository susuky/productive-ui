export default async function(g){
 const p=g.apps['after-complete'].page;await p.goto('http://127.0.0.1:30361/#/settings/data',{waitUntil:'networkidle'});await p.getByText('Preferences and permissions',{exact:true}).click();await p.waitForTimeout(200);
 const snapshot=await p.locator('main').ariaSnapshot();await g.fs.writeFile(g.path.join(g.artifacts,'preferences-aria-private.txt'),snapshot);
 return{route:await p.evaluate(()=>location.hash),controls:snapshot.split('\n').filter(x=>/button|heading|combobox|tab |link|radio/.test(x)).join('\n')};
}
