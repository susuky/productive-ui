const {settle,record,fixture,note,fs,path}=require('./ui.cjs')
const role=(p,role,name)=>p.getByRole(role,{name,exact:typeof name==='string'}),button=(p,name)=>role(p,'button',name)
const log=(p,action,detail={})=>record((p.logdir||'preview')+'/operations.jsonl',{id:p.id,size:p.size,stage:p.stage,action,...detail})
async function push(p,name){
 let target=button(p,name); log(p,p.phone?'tap':'Enter',{name:String(name)});if(p.phone)await target.tap();else await target.press('Enter')
}
async function receive(p,file=fixture){
 log(p,'import',{file:path.relative(__dirname,file)})
 let [chooser]=await Promise.all([p.waitForEvent('filechooser'),push(p,'匯入')]);await chooser.setFiles(file);await settle(p);
 let dialog=p.getByRole('dialog')
 if(await dialog.count()){log(p,'explicit',{role:await dialog.ariaSnapshot()});let confirm=dialog.getByRole('button',{name:/^確定|^繼續|^確認|^匯入|^取代/});if(p.phone)await confirm.tap();else await confirm.press('Enter');await settle(p)}
}
async function status(p,s){
 let radio=role(p,'radio',s),checked=p.getByRole('radio',{checked:true});log(p,p.phone?'tap-status':'keyboard-status',{s})
 if(p.phone){await p.getByText(s,{exact:true}).filter({visible:true}).all().then(async ls=>{let group=p.getByRole('radiogroup').or(p.getByRole('group',{name:'巡檢狀態'}));await group.getByText(s,{exact:true}).tap()})}
 else {for(let k=0;k<3 && !await radio.isChecked();k++)await checked.press('ArrowRight')}
 if(!await radio.isChecked())throw Error('status was not selected '+s)
}
async function edit(p,s='待修',text=note){await status(p,s);let field=role(p,'textbox','備註');if(p.phone)await field.tap();else await field.press('Control+a');await field.selectText();await p.keyboard.insertText(text);log(p,'input',{text});await push(p,'儲存');await settle(p)}
module.exports={log,role,button,push,receive,status,edit}
