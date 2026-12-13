const visits=[];
async function tabTo(pg,loc) {
 let i=0;
 while(!await loc.evaluate(el=>el===document.activeElement)){
  await pg.keyboard.press('Tab');
  if(++i>75)throw Error('Tab 無法到達 '+String(loc));
 }
 visits.push([String(loc),i]);
}
const {ui,settle,shot,write}=require('./common.cjs');
const button=(pg,name)=>pg.getByRole('button',{name,exact:typeof name==='string'});
const opener=(q,id,mode='edit')=>mode==='swap'?q==='Q14'?'Swap lanes':new RegExp('^(Move or swap|Swap or move).*'+id):new RegExp(({Q18:mode==='time'?'^Edit seed time':'^Edit or scratch',Q35:'^\\d ',Q09:'^Edit lane ',Q14:'^Heat '})[q]+'.*'+id);
async function use(pg,name){let l=(typeof name==='string'||name instanceof RegExp)?button(pg,name):name; if(pg.viewportSize().width<500){await l.tap()}else {await tabTo(pg,l);await pg.keyboard.press('Enter')}await pg.waitForTimeout(115)}
module.exports={button,opener,use}
const dialog=pg=>pg.getByRole('dialog');
async function enterTime(pg,q,t='00:31.95',id='S001'){await use(pg,opener(q,id,'time'));const box=pg.getByRole('textbox',{name:/Seed time/});if(pg.viewportSize().width<500){await box.tap();await box.fill(t)}else{await tabTo(pg,box);await pg.keyboard.press('Control+a');if(t)await pg.keyboard.type(t);else await pg.keyboard.press('Backspace')}await use(pg,'Save time')}
async function withdraw(pg,q,id='S006'){await use(pg,opener(q,id,'scratch'));await use(pg,/^Scratch( swimmer)?$/);let dlg=dialog(pg);if(await dlg.isVisible()){let confirm=dlg.getByRole('button',{name:/^(Confirm|Yes|Scratch)/i});if(await confirm.count()===1)await use(pg,confirm)}}
async function change(pg,q,a='S003',b='S001'){await use(pg,opener(q,a,'swap'));if(q==='Q14')await use(pg,opener(q,a));await use(pg,new RegExp(({Q18:'^\\d ',Q35:'^\\d ',Q09:'^Heat \\d lane ',Q14:'^Heat '})[q]+'.*'+b));if(await dialog(pg).isVisible()){let confirm=dialog(pg).getByRole('button',{name:/^(Confirm|Yes|Swap|Move)/i});if(await confirm.count()===1)await use(pg,confirm)}}
module.exports={...module.exports,dialog,enterTime,withdraw,change};

module.exports.visits=visits;
