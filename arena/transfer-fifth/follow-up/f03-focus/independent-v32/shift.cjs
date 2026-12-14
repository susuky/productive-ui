const o=require('./fallback.cjs'),{launchFallback,openFile,draw,S,open,wait,fs,storage,server,keys,focus,nav,tap,shot,read,prefs,menu,palette,contents,exp,make,control}=o
async function snapshot(p,a,n){await wait(150);let state={step:n,focus:await focus(p),viewport:await p.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,devicePixelRatio,navigator.maxTouchPoints]),drawing:await draw(p),palette:await contents(p)};a.push(state);await shot(p,n);return state}
async function history(p,i,a,redo=false){let id=redo?'tool_redo':'tool_undo';if(i)await tap(p,a,'#'+id);else{await nav(p,a,new RegExp('^'+id));await keys(p,a,'Enter')}await wait(200)}
async function shape(p,i,a,id){let l=p.locator('#svgcontent #'+id),b=await l.boundingBox();if(!b)throw Error('missing '+id);if(i)await tap(p,a,l);else{await p.mouse.click(b.x+b.width/2,b.y+b.height/2);a.push(['canvas click',id,b])};await wait(220)}
async function swatch(p,i,a,hex){await control(p,i,a,p.getByRole('button',{name:'Fill with '+hex,exact:true}));await wait(160)}
async function use(p,i,a,name){const see=async n=>snapshot(p,a,name+'-'+n);
 await see('original');for(let j=1;j<=3;j++){await palette(p,i,a);await see('open-'+j);if(j<3){await palette(p,i,a);await see('shut-'+j)}}
 await make(p,i,a,'Lunar Pier','#6146C8',name+'-create');await make(p,i,a,'Pine Bay','#20A47B',name+'-edit',true);
 await history(p,i,a);await see('undo-edit');await history(p,i,a,true);await see('redo-edit');await exp(p,i,a,name+'-export');
 await shape(p,i,a,'pier');await see('one');await p.keyboard.down('Shift');await shape(p,i,a,'beacon');await p.keyboard.up('Shift');await see('pair');await palette(p,i,a);await palette(p,i,a);await see('alt-p');await swatch(p,i,a,'#20A47B');await see('pair-filled');await history(p,i,a);await see('pair-undo');await history(p,i,a,true);await see('pair-redo');await palette(p,i,a);await see('prepared')
}
async function more(p,i,a,name){let see=n=>snapshot(p,a,name+'-'+n);await see('reopened');await palette(p,i,a);await shape(p,i,a,'beacon');await see('continued-selection');await palette(p,i,a);await palette(p,i,a);await swatch(p,i,a,'#000000');await see('continued-edit');await palette(p,i,a);await history(p,i,a);await see('continued-undo')}
async function dlSvg(p,i,a,n){let downloads=[],log=dl=>downloads.push(dl),pending=p.waitForEvent('download',{timeout:6000}).catch(()=>null);p.on('download',log);await menu(p,i,a,'save');await wait(550);await shot(p,n+'-saving');let dl=await pending;if(!dl)throw Error('save download missing');await dl.saveAs(S+'/'+n+'.svg');await wait(250);p.off('download',log);a.push({downloads:downloads.length,suggested:dl.suggestedFilename(),file:n+'.svg',svg:fs.readFileSync(S+'/'+n+'.svg','utf8')})}
async function run(i,url){let a=[],name='shift-'+i,url2=url.replace('127.0.0.1','svg-review.invalid');
 for(let step of [0,1]){let b=await launchFallback(),p=await open(b,i,url2,S,a);
 try{a.push({process:step,secure:await p.evaluate(()=>isSecureContext)});await prefs(p,i,a,2,false);await menu(p,i,a,'esc');await openFile(p,i,a,S+'/'+(step?name:'marina')+'.svg');if(!step){await use(p,i,a,name);await dlSvg(p,i,a,name)}else await more(p,i,a,name)}
 catch(e){a.push({error:e.stack,ui:await p.locator('body').ariaSnapshot().then(t=>t.slice(-920))});await shot(p,name+'-error');break}
 finally{await b.close();storage(S,name,a);console.log('fallback',i,step,JSON.stringify(a.filter(x=>x.drawing||x.error).map(x=>x.error?.slice(0,200)||[x.step,x.palette?.active,x.drawing?.selection,...x.drawing?.shapes.slice(0,2).map(y=>y.fill)]).slice(-11)))}}}
if(require.main===module)(async()=>{let {srv,url}=await server('svg');try{await Promise.all([0].map(i=>run(i,url)))}finally{srv.close()}})().catch(e=>{console.error(e);process.exitCode=1})
module.exports={...o,snapshot,history,shape,swatch,use,more,dlSvg,run}
