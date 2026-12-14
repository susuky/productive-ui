const o=require('./exercise.cjs'),{S,fs,server,headed,open,wait,keys,focus,nav,tap,shot,draw,read,prefs,menu,palette,contents,exp,make,control,snapshot,history,shape,swatch,storage}=o
async function run(i,url){
 let a=[],name='native-'+i,out=S+'/bay-'+i+'-'+Date.now()+'.svg';
 out=require('./native-'+i+'.json').find(v=>v.saved).saved;name='resume-'+i;for(let fresh of [true]){
 try{await headed((fresh?7793:7723)+i,async(b,xd,win,osShot)=>{
 let p=await open(b,i,url,S,a);p.on('console',m=>{if(m.type()==='error')a.push({console:m.text().slice(0,300)})});let see=s=>snapshot(p,a,name+'-'+s);
 let os=async(which,file,n)=>{await menu(p,i,a,which);await wait(840);let list=win().split('\n').filter(Boolean),title=list.find(l=>!/Chrome for Testing/.test(l)),record={native:which,file,n,windows:list};a.push(record);osShot(name+'-'+n+'-picker');if(!title)throw Error('No native window '+n+' '+win()+' '+(await p.locator('body').ariaSnapshot()).slice(-500));
 let target=xd('search','--onlyvisible','--name',title).split('\n').pop();xd('windowfocus','--sync',target);await wait(90);
 if(!file)xd('key','Escape');else{if(which==='open')xd('key','ctrl+l');else xd('key','ctrl+a');await wait(155);xd('type','--clearmodifiers','--delay','5',file);await wait(350);osShot(name+'-'+n+'-typed');xd('key','Return')}
 await wait(1250);record.after=win();if(record.after.includes(title)){osShot(name+'-'+n+'-still');throw Error('Native window remains '+record.after)}
 xd('search','--onlyvisible','--name','Chrome for Testing','windowfocus','--sync');await wait(250);await see(n)};
 a.push({fresh,security:await p.evaluate(()=>[isSecureContext,typeof showOpenFilePicker,typeof showSaveFilePicker])});
 await prefs(p,i,a,2,false);await menu(p,i,a,'esc');await os('open',fresh?out:S+'/marina.svg',fresh?'reopen':'first');
 if(!fresh){await palette(p,i,a);await make(p,i,a,'Pine Bay','#20A47B',name+'-create');await shape(p,i,a,'pier');if(i)await tap(p,a,'#palette-multi');else await p.keyboard.down('Shift');await shape(p,i,a,'beacon');if(!i)await p.keyboard.up('Shift');await see('pair');
 if(!i){await palette(p,i,a);await palette(p,i,a);await see('refocused')}await swatch(p,i,a,'#20A47B');await see('fill');await history(p,i,a);await see('undo');await history(p,i,a,true);await see('redo');await palette(p,i,a);
 await os('save',null,'cancel-save');await os('open',null,'cancel-open');await history(p,i,a);await see('after-cancel-undo');await history(p,i,a,true);await see('after-cancel-redo');await os('save',out,'store');a.push({saved:out,svg:fs.readFileSync(out,'utf8')})}
 else{await shape(p,i,a,'beacon');await palette(p,i,a);await see('continue-selected');await swatch(p,i,a,'#000000');await see('continue-edit');if(!i)await palette(p,i,a);await history(p,i,a);await see('continue-undo')}
 await p.context().close()})}catch(e){a.push({error:e.stack});break}finally{storage(S,name,a);console.log(i,fresh,JSON.stringify(a.filter(x=>x.error||x.native||x.drawing||x.saved).map(x=>x.error?.slice(0,420)||x.native&&[x.n,x.windows]||x.saved||[x.step,x.drawing.selection,x.drawing.shapes.slice(0,2).map(s=>s.fill)])))}
 }}
;(async()=>{let {srv,url}=await server('svg');try{await Promise.all((process.argv.slice(2).length?process.argv.slice(2).map(Number):[0,1,2]).map(i=>run(i,url)))}finally{srv.close()}})().catch(e=>{console.error(e);process.exitCode=1})
