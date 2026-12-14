const {A,storage,fs,server,launch,open,inspect,reach,choose,tap,focus,keys,wait,sw,options}=require('./arena-ops.cjs')
const cases=[
 ['seventh-h32','seventh-sound-regions','productive-ui'],
 ['seventh-h03','seventh-image-compare','productive-ui'],
 ['fifth-f03','svg-palettes','productive-ui'],
 ['unpublished','seventh-image-compare','interface-design'],
 ['queue-productive-ui-v05-1','queue','productive-ui'],
 ['queue-v08-productive-ui-2','queue','productive-ui'],
 ['queue-v08-no-skill-1','queue','no-skill'],
 ['queue-baseline','queue','no-skill'],
 ['history','','']
];
async function copy(p,i,a){await reach(p,i,a,'copy-prepare',false);a.push({copy:await p.evaluate(()=>navigator.clipboard.readText()),label:await p.locator('#copy-prepare').innerText()})}
async function links(p,a,r){
 let list=r.links.filter(t=>/Raw observations|Open preview|rendering for|after action|Short phone/.test(t.label)&&t.href);let assets=[];
 for(let {href,label} of list){let q=await p.context().request.get(href);assets.push({label,url:href,status:q.status(),type:q.headers()['content-type'],bytes:(await q.body()).length});await q.dispose()}
 a.push({assets})}
async function prep(p,i,a){let l=p.getByRole('link',{name:'Prepare a comparison',exact:true});if(i){let b=await l.boundingBox();let k=0;while(b.y+b.height>p.viewportSize().height&&k<6){await sw(p,1);b=await l.boundingBox();k++}a.push({target:'Prepare',via:'swipe',count:k});await tap(p,a,l)}
 else{let k=0;while(!(await l.evaluate(e=>e.matches(':focus')))&&k<15){await keys(p,a,'Tab');k++}a.push({target:'Prepare',via:'Tab',count:k});await keys(p,a,'Enter')};await wait(350)}
async function test(i,b,fresh,url,[run,task,arm]){
let a=[],name='route-'+i+'-'+run,un=run==='unpublished',pure=run==='history',route=url+'?view=results'+(pure?'':un?'&task='+task+'&arm='+arm:'&run='+run),p=await open(b,i,route,A,a);
try{await p.context().grantPermissions(['clipboard-read','clipboard-write']);let first=await inspect(p,a,name+'-land');if(pure)return;
if(!un)await links(p,a,first);
await p.reload();await wait(470);await inspect(p,a,name+'-reload');
let q=await open(fresh,i,route,A,a);await inspect(q,a,name+'-fresh');await q.context().close();
if(un)await prep(p,i,a);else await reach(p,i,a,'conditions-tab',true);
let runPage=await inspect(p,a,name+'-back');a.push({expected:[task,arm],actual:await p.locator('select:visible').evaluateAll(els=>els.map(e=>e.value))});await copy(p,i,a);await reach(p,i,a,'runs-tab',true);let selected=await inspect(p,a,name+'-results');if(un)await prep(p,i,a);else await reach(p,i,a,'conditions-tab',true);
if(['seventh-h32','seventh-h03','fifth-f03','unpublished'].includes(run)){
 let [next,t,u]=cases[(cases.findIndex(x=>x[0]===run)+1)%4];await choose(p,i,a,'prepare-task',t);await choose(p,i,a,'prepare-arm',u);let stage=await inspect(p,a,name+'-change');await copy(p,i,a);await reach(p,i,a,'runs-tab',true);let match=await inspect(p,a,name+'-changed-result');a.push({changed:[t,u],to:match.url,shown:match.links.find(x=>x.id==='run-select')?.label})}
}catch(e){a.push({error:e.stack});await inspect(p,a,name+'-error').catch(()=>{})}finally{
 storage(A,name,a);console.log(name,JSON.stringify(a.filter(x=>x.actual&&!x.index||x.error||x.changed||x.copy).map(x=>x.error?.slice(0,95)||x.changed&&[x.changed,x.shown]||x.actual||x.copy?.slice(0,53))));await p.context().close()}}
if(require.main===module)(async()=>{let b=await launch(),fresh=await launch(),{srv,url}=await server('arena');try{await Promise.all([0,1,2].map(async i=>{for(let c of cases)await test(i,b,fresh,url,c)}))}finally{await b.close();await fresh.close();srv.close()}})().catch(e=>{console.error(e);process.exitCode=1})
module.exports={test,links,cases}
