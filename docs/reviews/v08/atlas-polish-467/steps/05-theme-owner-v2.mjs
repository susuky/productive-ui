export default async function(g){
 const source=g.path.join(g.artifacts,'source'),owners=g.execFileSync('rg',['-n','--glob','*.tsx','--','main-shell|main-content|modal-backdrop|appearanceStyle|data-theme|session-local-confirmation',g.path.join(source,'apps/web/src')],{encoding:'utf8'});
 const p=g.apps['after-complete'].page;await p.setViewportSize({width:1440,height:900});await p.goto('http://127.0.0.1:30361/#/settings/data',{waitUntil:'networkidle'});await p.waitForTimeout(300);
 await g.capture('theme-before-data-1440',p);
 const colors=await p.evaluate(()=>Object.fromEntries(['html','body','.app-shell','.main-shell','.main-content','.sidebar','.btn.primary','.sidebar-settings-row a'].map(selector=>{const e=document.querySelector(selector);if(!e)return[selector,null];const s=getComputedStyle(e);return[selector,{font:s.fontFamily,bg:s.backgroundColor,color:s.color,accent:s.getPropertyValue('--accent'),ink:s.getPropertyValue('--ink'),surface:s.getPropertyValue('--surface'),class:e.className,inline:e.getAttribute('style')}];})));
 await g.fs.writeFile(g.path.join(g.evidence,'theme-before-data.json'),JSON.stringify(colors,null,2));return{owners:owners.slice(-10500),colors};
}
