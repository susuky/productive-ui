const {main,dims,sample,vp,write,fs,path,txt,ctrls}=require('./bench.cjs'),{desk}=require('./desk.cjs')
const [a,...cases]=process.argv.slice(2)
const s0=JSON.parse(fs.readFileSync(sample)),expected=require('../../judging/expected-H.json'),note=expected.newLoan.note,due='2026-12-21',priorNote='研習，借出\nÉté'
const read=f=>JSON.parse(fs.readFileSync(f))
const output=process.env.FOLDER||'core'
const memberQuery=a==='Y30'?'#memberQuery':'#find'
const code=n=>'TL'+String(n).padStart(2,'0')
async function run(env,job,wh=dims[0]){
 const dir=output+'/'+a+'/'+wh.join('x')+'/'+job
 const d=desk(env,a,wh,dir)
 const log={alias:a,job,configuredViewport:{width:wh[0],height:wh[1]},input:'original/sample.json',startedAt:new Date().toISOString(),origin:env.origin,actions:d.actions,downloads:d.files,events:[]}
 const put=()=>write(dir+'/operations.json',log)
 let id=job
 function track(n){id=code(n);d.actions.push(id)}
 function name(x){return id+'-'+x}
 async function record(label,img=false,extra={}){const k=name(label);if(img)await d.shot(k+'.png');const x={id,label,at:new Date().toISOString(),actionIndex:d.actions.length,...img&&{screenshot:k+'.png'},...extra,...await d.snap()};log.events.push(x);put();return x}
 async function save(label,csv=false){const f=await d.exp(name(label)+(csv?'.csv':'.json'));if(await d.l('#exportWork').isVisible())await d.click(d.btn('Close'));put();if(!csv){let o=read(f),items=o.loans.flatMap(l=>l.items);console.log(a,wh[0],name(label),o.loans.length,items.length,items.filter(i=>i.returnedOn===null).length,o.loans.filter(l=>!s0.loans.some(x=>x.id===l.id)).map(l=>[l.memberId,l.items.map(i=>i.assetId+(i.returnedOn?'r':'o')).join(',')]).join('/'))}return f}
 async function reopen(to=a){const ctx=d.p.context(),url=d.p.url();await d.p.close();env.set(to);d.actions.push('Closed tab. Same context, serving '+to+' at '+url);d.p=await ctx.newPage();d.p.setDefaultTimeout(2600);d.p.on('dialog',async z=>{d.actions.push('Accept '+z.message());await z.accept()});await d.p.goto(url);await d.wait(200);log.events.push({id,label:'reopen',urlBefore:url,urlAfter:d.p.url(),sameContext:d.p.context()===ctx,serving:to,actionIndex:d.actions.length});put()}
 async function mirror(label){const draft=d.p,ctx=draft.context();d.p=await ctx.newPage();d.p.setDefaultTimeout(2800);d.actions.push('Inspect saved desk in second tab, same context');await d.p.goto(draft.url());await d.wait(150);await save(label);await d.p.close();d.p=draft;await draft.bringToFront();d.actions.push('Back to unchanged draft tab');put()}
 async function untargeted(s){const x=d.l(s);await x.scrollIntoViewIfNeeded();let z=await x.boundingBox();d.actions.push('Physical click '+String(s)+' @'+Math.round(z.x+z.width/2)+','+Math.round(z.y+z.height/2));await d.p.mouse.click(z.x+z.width/2,z.y+z.height/2);await d.wait(130)}
 async function checkout(user='M-001',ids=['T-002','T-003'],q=note){await d.newLoan();await d.member(user);for(let i of ids)await d.tool(i);await d.details(due,q);await record('before-submit',true,{due:await d.l('#due').inputValue(),note:await d.l('#note').inputValue()});await d.commit();await d.wait(110)}
 async function uiHistory(){return await d.p.locator('button:visible').evaluateAll(els=>els.filter(x=>/T-00[123]/.test(x.innerText)||/T-00[123]/.test(x.getAttribute('aria-label'))).map(x=>({name:x.innerText,aria:x.getAttribute('aria-label'),disabled:x.disabled,ariaDisabled:x.getAttribute('aria-disabled'),pressed:x.getAttribute('aria-pressed')})))}
 const undo=async()=>{await d.click('#undo');await d.wait(100)}
 try{
 await d.start(job==='migration'?'original':a)
 Object.assign(log,await vp(d.p))
 if(job!=='migration'&&job!=='receiver-recovery')await d.imp(sample)
 if(job==='identify'){
 track(1);await record('open',true);for(const [label,re] of [['overdue',/^Overdue/],['partial',/^Partial/],['complete',/^(Returned|Completed)/],['all',/^All/]]){await d.click(d.btn(re));let x=await record(label);console.log(label,x.text.match(/L-\d+/g))}
 await d.newLoan();await d.fill(memberQuery,'Jamie Park');await record('name-match');await d.fill(memberQuery,'M-001');await record('id-match');await d.member('M-001')
 const find=d.l('input[type=search]:visible').last();await d.fill(find,'Cordless drill');await record('three-drills',true,{tools:await uiHistory()});await d.fill(find,'T-002');await record('single-drill',false,{tools:await uiHistory()});await mirror('S0')
 }
 if(job==='migration'){
 track(2);log.input='original product at '+d.p.url()+' seeded with sample.json';await d.imp(sample);await d.newLoan();await d.click('#member');await d.member('M-003');await d.click('#asset');await d.tool('T-004');await d.date('#due',due);await d.fill('#note',priorNote);await d.commit();await record('original',true);await save('original')
 await reopen();await record('upgraded',true);await save('upgraded');await d.ret('T-004');await record('returned');await save('returned');await undo();await record('undo',true);await save('undo')
 }
 if(job==='basket'||job==='receiver-recovery'){
 let h=dir+'/../basket/TL08-H.json'
 if(job==='basket'){
 track(3);await checkout();await record('committed',true);await save('S3')
 track(6);await d.ret('T-002');await record('partial',true);await save('partial');await undo();await record('restored');await save('undo');await d.ret('T-002');await record('partial-again');await save('partial-again')
 track(7);await reopen();await record('reopened',true);await save('reopened');await undo();await record('undo');await save('undo');await d.ret('T-003');await record('corrected',true)
 track(8);await d.search('M-001');await record('filter',true,{query:await d.l('#search').inputValue()});h=await save('H')
 track(9);await record('filter',false,{query:await d.l('#search').inputValue()});await save('H',true)
 }else{log.input=h;log.recovery='Reviewer selector matched Undo behind the dialog. Use the visible Add button. Preserve first interruption.'}
 track(10);await d.start();await d.imp(h);await record('received',true);await undo();await record('undo',true);await save('undo');await d.ret('T-002');await record('first');await save('first');await d.ret('T-003');await record('both');await save('both');await checkout('M-008',['T-003'],'');await record('next');let final=await save('next');await reopen();await record('reopened',true);await save('reopened');await d.start();await d.imp(final);await record('received-next');await save('received-next')
 }
 if(job==='invalid'){
 track(5);await d.newLoan();await d.member('M-001')
 let x=d.btn(/T-001/).filter({hasNotText:/Return/}).first()
 await record('unavailable-before',false,{tools:await uiHistory()});await untargeted(x);await record('unavailable-attempt',true,{tools:await uiHistory()});await mirror('unavailable')
 let sub=await d.l('#submitLoan').isVisible()?'#submitLoan':'#review';await record('empty-before',false,{control:sub,disabled:await d.l(sub).isDisabled()});await untargeted(sub);if(sub==='#review' && await d.l('#submitLoan').isVisible())await untargeted('#submitLoan');await record('empty-attempt',true);await mirror('empty')
 if(!await d.btn(/T-002/).first().isVisible()&&await d.l('#asset').isVisible())await d.click('#asset')
 await d.tool('T-002');await record('first-add',false,{tools:await uiHistory()})
 let add=d.btn(/T-002/).filter({hasNotText:/from basket/}).first();await untargeted(add);await record('second-add',true,{tools:await uiHistory()});await mirror('duplicate')
 }
 if(job==='keyboard'){
 track(4);await require('./keyboard.cjs')({d,record,mirror,save,put,log,due,uiHistory})
 }
 if(job==='touch'){
 track(wh[0]===390?11:12);await checkout();await record('committed',false);await d.ret('T-002');await record('partial',true);await undo();await record('undo');let f=await save('send');await d.start();await d.imp(f);await record('received',true);await d.ret('T-003');await record('returned',true);await save('returned')
 }
 log.finishedAt=new Date().toISOString();put()
 }catch(e){
 log.interruption={id,at:new Date().toISOString(),message:String(e),stack:e.stack};console.log('INTERRUPTION',a,job,id,String(e).slice(0,540));try{let x=await record('first-interruption',true);console.log(x.text.slice(-330),x.buttons.slice(-13).join(' | '))}catch{}put()
 }finally{await d.close()}
}
main(async(env)=>{for(let j of cases.length?cases:['identify','migration','basket','keyboard','invalid','touch'])if(j==='touch')await Promise.all(dims.slice(1).map(wh=>run(env,j,wh)));else await run(env,j)})
