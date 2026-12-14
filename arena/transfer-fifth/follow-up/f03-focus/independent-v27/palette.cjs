const {run,fs,A,U,N}=require('./harness.cjs')
const C=['#218976','#DF633D','#525AA6'],D='#A41E62',name='Tidal Gorge',finalName='Otter Falls'
const rgb=v=>'rgb('+[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)).join(', ')+')'
const fill=v=>'[title^="Fill with '+v+' "]'
async function toggle(t,open=true){if(await t.loc('#palette-new').isVisible()!==open)await t.act('#palette-toggle')}
async function create(t){let {act,enter}=t;await toggle(t);await act('#palette-new');await enter('#palette-name',name);for(let i=0;i<C.length;i++){if(i)await act('#palette-add');await enter('[aria-label="Hex color '+(i+1)+'"]',C[i])}await act('#palette-save')}
const proj=s=>[s.name,s.size,s.palette.slice(1),s.objects.jetty?.x,s.objects.jetty?.paint,s.objects.sail?.paint]
async function palette(t){
let {open,shape,key,check,read,mark,shot,act,enter,loc,download,undo,redo,pick,p}=t;await open();await shape('jetty');let initial=await mark('initial'),states=[initial]
let action=async(tag,fn)=>{let prior=states.at(-1);await fn();let s=await mark(tag,true);check(tag+'-1-step',s.history[0],prior.history[0]+1);states.push(s);return s}
let add=await action('new',()=>create(t));console.log(t.width,add.palette);check('new-selected',add.palette[1],name)
await action('first-paint',()=>act(fill(C[0])));await action('rename',async()=>{await act('#palette-edit');await enter('#palette-name',finalName);await act('#palette-save')})
await action('move',async()=>{await toggle(t,false);await shape('jetty');await key('ArrowRight')})
await action('recolor',async()=>{await toggle(t,true);await act('#palette-edit');await enter('[aria-label="Hex color 2"]',D);await act('#palette-save')})
await action('reorder',async()=>{await act('#palette-edit');await act('[aria-label="Move color 2 up"]');await act('#palette-save')})
await action('remove-color',async()=>{await act('#palette-edit');await act('[aria-label="Remove color 3"]');await act('#palette-save')})
await act('#palette-edit');await act('#palette-save');let noedit=await mark('nochange');check('unchanged',noedit.history,states.at(-1).history)
let json=await download('otter','#palette-export');let data=JSON.parse(fs.readFileSync(json,'utf8'));t.out.palette=data;console.log(t.width,data)
await action('multi-color',async()=>{await toggle(t,false);await shape('jetty');await shape('sail',true);await toggle(t);await act(fill(D))})
await action('duplicate-import',()=>pick('#palette-import',json))
await action('delete-palette',async()=>{await act('#palette-edit');await act('#palette-delete');if(await loc('#palette-dialog').isVisible())await act('#palette-delete')})
await toggle(t,false)
for(let i=states.length-2;i>=0;i--){await undo();let u=await mark('undo-'+states[i].tag);check('undo-'+states[i].tag,proj(u),proj(states[i]))}
for(let i=1;i<states.length;i++){await redo();let r=await mark('redo-'+states[i].tag);check('redo-'+states[i].tag,proj(r),proj(states[i]))}
await download("mixed");await p.reload();await t.ready();await toggle(t);let again=await mark('reloaded',true);check('persistent',again.palette.slice(1),states.at(-1).palette.slice(1))
}
const tasks={palette}
run(tasks)
