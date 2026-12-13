const {fs,path,aliases,sizes,dot,design,access,wait,snap,dump}=require('./common.cjs');
function ui(x){
 const {p,role,act,mobile,alias,photo}=x;
 const btn=name=>role('button',name);
 const graph=id=>btn(new RegExp('^.+[·,] '+id+'(, Has note)?$')).first();
 const note=()=>role('textbox',/note/i);
 const choose=async id=>{await act(graph(id));await wait(310)};
 const enter=async(l,v,replace=true)=>{if(mobile)await l.tap();else await l.focus();if(replace)await p.keyboard.press('Control+a');await p.keyboard.insertText(v);await wait(740)};
 const write=async s=>enter(note(),s);
 const openMenu=async()=>{await act(btn(alias==='Q32'?/^(Workspace|Open or export workspace)$/:/^Share$/));await wait(180)};
 const output=async(l,folder,tag)=>{let [d]=await Promise.all([p.waitForEvent('download',{timeout:4000}),act(l)]);const f=folder+'/'+tag+'-'+path.basename(d.suggestedFilename());await d.saveAs(f);return f};
 const save=async(folder,tag)=>{await openMenu();await photo(folder+'/'+tag+'-export');const l=alias==='Q27'?role('link',/Save review/):btn(/^(Export workspace|Save file)/);const f=await output(l,folder,tag);if(await role('dialog').isVisible())await act(role('dialog').getByRole('button',{name:'Close',exact:true}));return f};
 const receive=async f=>{await openMenu();let [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:3000}),act(btn(/^(Import workspace|Open workspace or DOT|Open file)$/))]);await fc.setFiles(path.resolve(f));await wait(475);if(await btn('Open and replace current workspace').isVisible()){await act(btn('Open and replace current workspace'))}await wait(760)};
 const editDOT=async val=>{const ed=role('textbox',/^$|^DOT source$/).first();await ed.focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(val);await wait(1020)};
 const summary=async()=>{let a=await snap(p);return a.split('\n').filter(s=>/\[pressed\]|- code: review_|- textbox ".*[Nn]ote|print proof|Access review|Saved|保留另一|Notes [0-9]|[0-9]%|[0-9] nodes|error/.test(s)&&s.length<260).map(s=>s.trim()).join(' ')};
 const zoom=async()=>{await act(btn('Zoom in'));await wait(220)};
 return {btn,graph,note,choose,enter,write,openMenu,output,save,receive,editDOT,summary,zoom};
}
module.exports={ui};
