export default async function(s){
 const p=s.candidatePage;s.page=p;
 const note=async()=>await(await p.request.get(s.runtime.url+'api/notes/'+s.noteId)).json();
 const before=await note();await p.getByRole('dialog').getByRole('button',{name:'閱讀與方法',exact:true}).click();await p.getByRole('dialog').waitFor({state:'hidden'});await s.delay(700);
 const after=await note();await p.reload();await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();const reloaded=await note();await s.shot('24-moved-note-reloaded-320',p);
 await s.record('24-native-move-values.json',{before,after,reloaded});
 const {createRequire}=await import('node:module');const require=createRequire(s.path.join(s.root,'package.json'));const ax=require('@axe-core/playwright');s.AxeBuilder=ax.default||ax.AxeBuilder;s.auditInterface=(await import(s.path.join(s.root,'scripts/audit-interface.mjs'))).auditInterface;
 const rows=[];
 for(const[width,height]of[[320,568],[390,844],[1440,900]]){
  await p.setViewportSize({width,height});await p.goto(s.noteUrl);await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();await p.evaluate(()=>document.fonts.ready);
  const pane=p.locator('.note-workspace.kind-document').filter({visible:true});await pane.hover();await p.mouse.wheel(0,-100000);await s.delay(200);await p.locator('.content-toolbar').click({position:{x:4,y:4}});
  for(const state of['reading','writing']){
   if(state==='writing'){await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');}
   const render=await p.evaluate(s.auditInterface,{root:'body'}),axe=await new s.AxeBuilder({page:p}).analyze();await s.record('24-'+state+'-'+width+'-audit.json',{render,axe});await s.shot('24-'+state+'-'+width,p);
   rows.push({width,state,overflow:await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),render:render.findings,axe:axe.violations.map(x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  }
 }
 await p.setViewportSize({width:320,height:568});await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');
 const keyboard=[];for(const[name,locator]of[['insert',p.getByRole('button',{name:'插入',exact:true})],['block',p.locator('.mobile-block-trigger')]]){
  await locator.focus();await p.keyboard.press('Enter');const menu=await p.getByRole('menu').innerText();await s.shot('24-keyboard-'+name+'-320',p);await p.keyboard.press('Escape');keyboard.push({name,menu,focusReturned:await locator.evaluate(e=>e===document.activeElement)});
 }
 await s.record('24-final-targeted-audits.json',{rows,keyboard});return{moveBefore:before,moveAfter:after,moveReloaded:reloaded,rows,keyboard,disk:await s.disk()};
}