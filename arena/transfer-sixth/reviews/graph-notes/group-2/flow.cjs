const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs')
async function flow(b,a,s,dir,log,url=base){
 const {ctx,p,click,shot,vp,wait,mobile,controls,node,l}=await make(b,a,s,dir,log,url)
 const trace=m=>{log.steps.push(m);save(dir+'/trace.json',log)},menu=async()=>{if(a=='Y22'&&mobile&&!await l('#engine select').isVisible())await act('#more')},dismiss=async()=>{if(a=='Y22'&&mobile&&await l('#engine select').isVisible())await act('#more')},act=async (sel,options)=>{trace([mobile?'tap':'click',sel]);await click(sel,options)},choose=async(sel,v)=>{trace(['select',sel,v]);await l(sel).selectOption(v)},shotLog=async name=>{await shot(name);trace(['screenshot',name,await vp(),await summary()])}
 const summary=async()=>p.evaluate(()=>({note:document.querySelector('#note')?.value,engine:document.querySelector('#engine select')?.value,graph:[...document.querySelectorAll('g.node title')].map(g=>g.textContent),visible:document.body.innerText.slice(-600)}))
 const example=async()=>{if(a=='Y22'){await menu();await choose('#examples select','process');await dismiss()}else {await act(a=='Y28'?'#file-btn':'#open');await act(({Y34:'#original',Y28:'#legacy',Y14:'#example'})[a])}await node('a0').waitFor({state:'visible'});await wait(350)}
 const view=async v=>{await act('button[data-view="'+v+'"]');await wait(180)}
 const input=async(text,sel='#editor .ace_content')=>{await act(sel,{position:{x:21,y:15}});await p.keyboard.press('Control+a');trace(['keyboard','Control+a','insertText',text]);await p.keyboard.insertText(text);await wait(390)}
 const loadGraph=async()=>{await view(mobile?'dot':'split');await input(dot);if(mobile)await view('diagram');await node('east').waitFor({state:'visible'});await wait(280)}
 const pick=async id=>{trace([mobile?'tap node':'click node',id]);await click(node(id));await wait(120)}
 const notes=async()=>{for(let [id,n] of [['east',E],['west',W]]){await pick(id);await input(n,'#note')}await pick('east');await wait(260)}
 const engine=async v=>{await menu();await choose('#engine select',v);await dismiss();await wait(400)}
 const dl=async(sel,name)=>{const [f]=await Promise.all([p.waitForEvent('download',{timeout:4900}),act(sel)]);let file=dir+'/'+name+'-'+f.suggestedFilename();await f.saveAs(file);trace(['download',file,fs.statSync(file).size]);return file}
 const saveReview=async(name='review')=>{await menu();if(a=='Y14'&&!await l('#save').isVisible())await act('#share');let out=await dl(a=='Y22'?'#save-review':'#save',name);if(a=='Y14'&&await l('dialog[open]').isVisible())await act('dialog[open] [aria-label="Close"]');await dismiss();return out}
 const open=async(file)=>{await menu();if(a!='Y22')await act(a=='Y28'?'#file-btn':'#open');let [fc]=await Promise.all([p.waitForEvent('filechooser'),act(({Y34:'#choose',Y28:'#open',Y22:'#open-review',Y14:'#upload'})[a])]);trace(['filechooser',file]);await fc.setFiles(file);await wait(400)}
 return {ctx,p,click,shot,vp,wait,mobile,controls,node,l,example,view,input,loadGraph,pick,notes,engine,dl,saveReview,open,act,choose,trace,summary,shotLog,menu,dismiss}
}
module.exports={flow}
