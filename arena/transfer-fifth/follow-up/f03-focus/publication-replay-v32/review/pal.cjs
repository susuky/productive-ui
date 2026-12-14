const o=require('./ops.cjs'),{S,fs,wait,keys,focus,shot,tap,read,prefs,palette,palread,storage,server}=o,{profile}=require('./storage.cjs')
async function control(p,i,a,l,execute=true){if(typeof l==='string')l=p.locator(l);if(i){await tap(p,a,l)}else{for(let n=0;n<70;n++){if(await l.evaluate(el=>el.matches(':focus'))){if(execute)await keys(p,a,'Enter');return}await keys(p,a,'Tab')}throw Error('Tab failed '+l)}}
async function type(p,i,a,l,txt){await control(p,i,a,l,false);await p.keyboard.press('Control+a');await p.keyboard.type(txt,{delay:15});await wait(120);a.push({type:txt,focus:await focus(p)})}
async function make(p,i,a,name,tone,n,edit=false){
 await control(p,i,a,edit?'#palette-edit':'#palette-new');await wait(220);
 await type(p,i,a,'#palette-name',name);
 await type(p,i,a,p.getByRole('textbox',{name:'Hex color 1'}),tone);
 await shot(p,n+'-dialog');
 if(i)await tap(p,a,p.getByRole('button',{name:'Save palette'}));else await keys(p,a,'Enter');await wait(310);
 await shot(p,n+'-saved');a.push({step:n,ui:await palread(p),data:await read(p),palette:await contents(p)})}
async function exp(p,i,a,n){let pending=p.waitForEvent('download',{timeout:7000}).catch(()=>null);await control(p,i,a,'#palette-export');let dl=await pending;if(!dl)throw Error('no download');let file=S+'/'+n+'.json';await dl.saveAs(file);let data=JSON.parse(fs.readFileSync(file));a.push({download:dl.suggestedFilename(),file:n+'.json',data});return data}
async function contents(p){return p.evaluate(()=>{let s=document.querySelector('#palette-list');return {active:s?.value,all:s&&Array.from(s.options).map(o=>o.textContent),swatches:[...document.querySelectorAll('button[aria-label^="Fill with"]')].map(b=>b.getAttribute('aria-label')).slice(0,5)}})}
async function scenario(i,url){
 let a=[],name='private-'+i;
 try{await profile(i,url,async session=>{
 await session(url,async p=>{await prefs(p,i,a,1,false);await palette(p,i,a);await make(p,i,a,'Slate Bay','#236AC4',name+'-old');await exp(p,i,a,name+'-old-export');a.push({step:'before restart',data:await read(p)})})
 await session(url,async p=>{a.push({step:'prompt after full close',data:await read(p)});await prefs(p,i,a,2,false);await palette(p,i,a);a.push({step:'private start',palette:await contents(p)});await make(p,i,a,'June sunrise','#403369',name+'-created');await make(p,i,a,'June tide','#438F7B',name+'-edited',true);await exp(p,i,a,name+'-export');a.push({step:'after export',data:await read(p),palette:await contents(p)})})
 await session(url,async p=>{await prefs(p,i,a,2,false);await palette(p,i,a);a.push({step:'new private page',data:await read(p),palette:await contents(p)});await shot(p,name+'-new-private')})
 await session(url,async p=>{await prefs(p,i,a,1,true);await palette(p,i,a);a.push({step:'after allow',data:await read(p),palette:await contents(p)});await shot(p,name+'-restored');await exp(p,i,a,name+'-restored-export')})
 })}catch(e){a.push({error:e.stack})}finally{storage(S,name,a);console.log(i,JSON.stringify(a.filter(x=>x.step||x.error||x.download).map(x=>[x.step,x.palette,x.download,x.data?.name,x.error?.slice(0,300)])))}
}
if(require.main===module)(async()=>{const {srv,url}=await server('svg');try{await Promise.all([0,1,2].map(i=>scenario(i,url)))}finally{srv.close()}})().catch(e=>{console.error(e);process.exitCode=1})
module.exports={...o,control,type,make,exp,contents}
