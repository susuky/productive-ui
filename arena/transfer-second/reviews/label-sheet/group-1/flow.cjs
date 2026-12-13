const {shot,write,path}=require('./base.cjs');
const{act,btn,choose,set,field,enterLog}=require('./operate.cjs');
async function project(s){
 const p=s.p,t=(s.name==='Q04'||s.name==='Q30')?'Open studio':'Project';
 if(s.touch)await act(s,p.getByText(t,{exact:true}).first());else{
 for(let i=0;i<86;i++){
 const f=p.locator(':focus');
 if(await f.count()&&(await f.innerText().catch(()=>'')).includes(t)){enterLog(s,'tab to project',i);await p.keyboard.press('Enter');break}
 await p.keyboard.press('Tab')
 }
 await p.waitForTimeout(150)
 }
}
async function download(s,file,svg=false){
 if(!svg)await project(s);
 const [d]=await Promise.all([s.p.waitForEvent('download',{timeout:8500}),act(s,btn(s.p,svg?/^(Download )?SVG$/:/Export JSON/))]);
 await d.saveAs(file);enterLog(s,'download',[d.suggestedFilename(),file]);
}
async function transfer(s,file){
 const p=s.p;await project(s);
 const [f]=await Promise.all([p.waitForEvent('filechooser',{timeout:8000}),act(s,btn(p,/Import JSON/))]);
 p.on('dialog',async d=>{enterLog(s,'dialog',d.message());await d.accept()});
 await f.setFiles(path.resolve(file));await p.waitForTimeout(350);enterLog(s,'filechooser',file)
}
async function reopen(s,dir){
 await act(s,btn(s.p,'Save'));await shot(s.p,dir+'/saved');await s.p.close();s.p=await s.load();enterLog(s,'reopen','same browser context, new tab');await shot(s.p,dir+'/reopen')
}
async function correction(s,dir){
 await set(s,'X',110);await shot(s.p,dir+'/trial');await act(s,btn(s.p,'Undo'));await shot(s.p,dir+'/undo');enterLog(s,'undo result',await field(s.p,'X').inputValue())
}
module.exports={project,download,transfer,reopen,correction};
