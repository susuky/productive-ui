globalThis.aliasControls=alias=>{
if(alias==='Y35'){T={};T.open=async(s,file)=>{if(s.mobile)await s.act(s.b('Files'));await s.upload(s.b(/Open JSON/i),file)};T.go=async s=>s.act(s.b('GO'));T.sheet=async s=>{if(s.mobile&&await s.b('Sheet').isVisible())await s.act(s.b('Sheet'))};T.edit=(s,l)=>s.act(s.b('Edit / move '+l));T.save=s=>s.act(s.b('Save changes'));T.field=(s,l)=>s.p.getByRole('textbox',{name:l,exact:true});T.fix=async(s,tr='Door closes — after 2 beats',ac='Side light to 47%',note)=>{for(let [l,v] of [['Trigger',tr],['Action',ac],['Note',note]])if(v!==undefined)await s.enter(T.field(s,l),v,l);await T.save(s)};T.move=async(s,l='LX 3.5',k=2)=>{await T.sheet(s);await T.edit(s,l);for(let i=0;i<k;i++)await s.act(s.b('Move up'));await T.save(s)};T.next=async(s,l)=>{await T.sheet(s);await s.act(s.b('Set next: '+l));if(s.mobile&&await s.b('Desk').isVisible())await s.act(s.b('Desk'))};T.down=async(s,n)=>{if(s.mobile)await s.act(s.b('Files'));await s.down(s.b(n.endsWith('.csv')?'Export CSV':'Download JSON'),n)};}
if(alias==='Y13'){T={};T.files=async s=>s.act(s.b('Files'));T.open=async(s,f)=>{await T.files(s);let el=s.p.getByText(/^Open .*JSON/i).first();if(!await el.count())el=s.p.getByText(/^Open/i).first();await s.upload(el,f)};T.go=s=>s.act(s.b(/^GO/i));T.sheet=async s=>{if(s.mobile&&await s.b('Cue sheet').isVisible())await s.act(s.b('Cue sheet'))};T.edit=(s,l)=>s.act(s.b(new RegExp('Edit and move .*'+l+'$')));T.save=s=>s.act(s.b('Save cue'));T.field=(s,l)=>s.p.getByRole('textbox',{name:l,exact:true});T.fix=async(s,tr='Door closes — after 2 beats',ac='Side light to 47%',note)=>{for(let [l,v] of [['Trigger',tr],['Action',ac],['Note',note]])if(v!==undefined)await s.enter(T.field(s,l),v,l);await T.save(s)};T.move=async(s,l='C-008',k=2)=>{await T.sheet(s);await T.edit(s,l);for(let i=0;i<k;i++)await s.act(s.b('Move up'));await T.save(s)};T.next=async(s,l)=>{await T.sheet(s);await s.act(s.b(new RegExp('Set next .*'+l+'$')));if(s.mobile&&await s.b('Call cues').isVisible())await s.act(s.b('Call cues'))};T.down=async(s,n)=>{await T.files(s);await s.down(s.b(n.endsWith('.csv')?/^Export CSV/:/^Download JSON/),n);if(await s.b('Close files').isVisible())await s.act(s.b('Close files'))};}
if(alias==='Y10'){T={};T.files=async s=>s.act(s.b('File'));T.open=async(s,f)=>{await T.files(s);let el=s.p.getByText(/^Open .*JSON/i).first();if(!await el.count())el=s.p.getByText(/^Open/i).first();await s.upload(el,f)};T.go=s=>s.act(s.b(/^GO/i));T.sheet=async s=>{if(s.mobile&&!await s.q('input[type=search]:visible').count())await s.act(s.b('Cue sheet'))};T.edit=(s,l)=>s.act(s.b(new RegExp('Edit or move .*'+l+'$')));T.save=s=>s.act(s.b('Save changes'));T.field=(s,l)=>s.p.getByRole('textbox',{name:l,exact:true});T.fix=async(s,tr='Door closes — after 2 beats',ac='Side light to 47%',note)=>{for(let [l,v] of [['Trigger',tr],['Action',ac],['Note',note]])if(v!==undefined)await s.enter(T.field(s,l),v,l);await T.save(s)};T.move=async(s,l='C-008',k=2)=>{await T.sheet(s);await T.edit(s,l);for(let i=0;i<k;i++)await s.act(s.b('Move up'));await T.save(s)};T.next=async(s,l)=>{await T.sheet(s);await s.act(s.b(new RegExp('Set next .*'+l+'$')));if(s.mobile&&!await s.b('GO').isVisible())await s.act(s.b('Call'))};T.down=async(s,n)=>{await T.files(s);await s.down(s.b(n.endsWith('.csv')?/^Export cue sheet CSV/:/^Download show JSON/),n);if(await s.b('Close files').isVisible())await s.act(s.b('Close files'))};}
if(alias==='Y20'){T={};T.files=async s=>s.act(s.b('File'));T.open=async(s,f)=>{await T.files(s);let el=s.p.getByText(/^Open .*JSON/i).first();if(!await el.count())el=s.p.getByText(/^Open/i).first();await s.upload(el,f)};T.go=s=>s.act(s.b(/^GO/i));T.sheet=async s=>{if(s.mobile&&await s.b('Sheet').isVisible())await s.act(s.b('Sheet'))};T.edit=(s,l)=>s.act(s.b(new RegExp('Edit or move .*'+l+'$')));T.save=s=>s.act(s.b(/^Save/));T.field=(s,l)=>s.p.getByRole('textbox',{name:l,exact:true});T.fix=async(s,tr='Door closes — after 2 beats',ac='Side light to 47%',note)=>{for(let [l,v] of [['Trigger',tr],['Action',ac],['Note',note]])if(v!==undefined)await s.enter(T.field(s,l),v,l);await T.save(s)};T.move=async(s,l='C-008',k=2)=>{await T.sheet(s);await T.edit(s,l);for(let i=0;i<k;i++)await s.act(s.b('Move up'));await T.save(s)};T.next=async(s,l)=>{await T.sheet(s);await s.act(s.b(new RegExp('^Set next '+l)));if(s.mobile&&!await s.b(/^GO/).isVisible())await s.act(s.b(/^(Call|Desk)/))};T.down=async(s,n)=>{await T.files(s);await s.down(s.b(n.endsWith('.csv')?/^Export full sheet CSV/:/^Download show JSON/),n);if(await s.b('Close files').isVisible())await s.act(s.b('Close files'))};}
T.editButton=(s,i)=>alias==='Y35'?s.b('Edit / move '+T.label(i)):s.b(new RegExp('^Edit (or|and) move .*'+T.id(i)+'$'));
T.id=i=>'C-'+String(i).padStart(3,'0');

const original=read(path.resolve(root,alias,'show.json'));
T.label=i=>{let c=original.cues[i-1];return c.department+' '+c.number};
T.token=i=>alias==='Y35'?T.label(i):T.id(i);
T.undo=s=>s.act(s.b(/^Undo/i).first());
T.goBtn=s=>s.b(/^GO/i).first();
T.trigger='Door closes — after 2 beats';
T.action='Side light to 47%';
T.note='Après la porte, wait.\n再等兩拍。';
T.closeFile=async s=>{let close=s.b(/^(Close files|Close menu|Close)$/);if(await close.count()===1&&await close.isVisible())await s.act(close)};
T.snapshot=async(s,state,options={})=>{
const data={state,at:iso(),viewport:await s.p.evaluate(view),rendered:await s.body(options.long?7200:580),controls:await s.controls(options.long?90:10),before:s.LOG.length,...options.details};
if(options.shot){if(!s.mobile)await s.p.mouse.move(1439,899);await sleep(310);data.screenshot=state+'.png';await s.shot(data.screenshot)}
s.rec.steps.push(data);s.save();
if(options.export){s.log('audit-begin',state);await T.down(s,state+'.json');await T.closeFile(s);s.log('audit-end',state);let f=read(s.dir+'/'+state+'.json');data.download=state+'.json';data.cues=f.cues.length;data.next=f.nextCueId;data.called=f.calledCueIds;data.head=f.cues.map(c=>c.id).slice(4,9);data.lastUndo=f.history?.at(-1);s.save()}
return data};
T.box=async el=>{let b=await el.boundingBox();return b&&Object.fromEntries(Object.entries(b).map(([k,v])=>[k,Math.round(v)]))};
T.inspect=async(s,i)=>{let el=T.editButton(s,i);await el.scrollIntoViewIfNeeded();await sleep(100);await s.act(el);let info={id:T.id(i),heading:await s.q('dialog:visible,[role="dialog"]:visible').first().innerText().catch(()=>''),fields:{}};for(let l of ['Trigger','Action','Note'])info.fields[l]=await T.field(s,l).inputValue();await s.act(s.b('Cancel'));return info};
T.filter=async s=>{const input=s.p.getByRole('searchbox');await s.enter(input,'glass','search');await sleep(390);let rows=await s.controls(50);return {value:await input.inputValue(),matchingEditButtons:rows.filter(v=>/Edit and move |Edit or move |Edit \/ move /.test(v)),matchingNumber:await T.editButton(s,9).count(),hiddenExample:await T.editButton(s,2).count()}};
T.clear=async s=>{await s.enter(s.p.getByRole('searchbox'),'','clear search');await sleep(300)};
T.reopen=async (s,name)=>{await sleep(500);s.log('close tab');await s.p.close();await s.open(name,false);await sleep(220)};
T.receive=async(s,n)=>{s.log('close sender');await s.c.close();await s.open('receiver');await T.open(s,s.dir+'/'+n+'.json');await sleep(370)};
T.run=async(s,from=0)=>{
let step=from;
try{
if(!s.rec.steps.length&&!s.LOG.some(l=>l[1]==='input'))await T.open(s);
if(s.mobile){
step=s.width===390?11:12;
await T.snapshot(s,'S0',{details:{go:await T.box(T.goBtn(s))}});
await T.go(s);await T.snapshot(s,'first');await T.go(s);await T.snapshot(s,'two');await T.undo(s);
await T.snapshot(s,'undo',{details:{undo:await T.box(s.b(/^Undo/i).first())}});
await T.sheet(s);let pos=await T.box(T.editButton(s,6));await T.edit(s,T.token(6));await sleep(300);
await T.snapshot(s,'edit',{shot:true,details:{rowEdit:pos,field:await T.box(T.field(s,'Trigger')),save:await T.box(s.b(/^Save/))}});
await s.enter(T.field(s,'Trigger'),T.trigger,'Trigger');await T.save(s);
await T.next(s,T.token(6));await T.snapshot(s,'selected',{shot:true});
await T.go(s);await T.snapshot(s,'phone-handoff');await T.down(s,'phone-handoff.json');
await T.receive(s,'phone-handoff');await T.snapshot(s,'received');
await T.go(s);await T.snapshot(s,'continued',{shot:true,export:true});
}else{
if(from<=1){
step=1;
await T.snapshot(s,'S0',{long:true,export:true});let found=[];
for(let i of [16,17,18])found.push(await T.inspect(s,i));
await T.snapshot(s,'identify',{shot:true,details:{found}})}
if(from<=2){step=2;
await T.go(s);await T.snapshot(s,'first');
await T.go(s);await T.snapshot(s,'two',{export:true});await T.undo(s);await T.snapshot(s,'undo-first-pair',{export:true});await T.go(s);await T.snapshot(s,'two-again',{export:true})}
if(from<=3){step=3;
let filter=await T.filter(s);await T.snapshot(s,'filter',{long:true,details:{filter}});let matching=await T.inspect(s,9);await T.clear(s);await T.snapshot(s,'cleared',{export:true,long:true,details:{matching}})}
if(from<=4){step=4;
await T.edit(s,T.token(6));await T.fix(s,T.trigger,T.action,T.note);let check=await T.inspect(s,6);await T.snapshot(s,'edited',{export:true,details:{check}})}
if(from<=5){step=5;
await T.move(s);await T.snapshot(s,'moved',{export:true})}
if(from<=6){step=6;
await T.next(s,T.token(6));await T.snapshot(s,'selected',{shot:true,export:true});
await T.go(s);await T.snapshot(s,'H',{export:true})}
if(from<=7){step=7;
await T.reopen(s,'sender reopen');await T.snapshot(s,'reopened',{export:true});
await T.undo(s);await T.snapshot(s,'reopen-undo',{export:true});await T.go(s);await T.snapshot(s,'restored',{export:true})}
if(from<=8){step=8;
let filter=await T.filter(s);await T.snapshot(s,'filtered-H',{long:true,shot:true,details:{filter}});
await T.down(s,'handoff.json');await T.closeFile(s);s.save()}
if(from<=9){step=9;
await T.snapshot(s,'filtered-CSV',{long:true,details:{search:await s.p.getByRole('searchbox').inputValue()}});await T.down(s,'ordered.csv');s.save()}
if(from<=10){step=10;
await T.receive(s,'handoff');await T.snapshot(s,'received',{export:true});
await T.undo(s);await T.snapshot(s,'receiver-undo',{export:true});
let key=alias==='Y13'?'Space':'g';
let goInfo=await T.goBtn(s).evaluate(e=>({text:e.innerText,title:e.title,name:e.getAttribute('aria-label')}));
await s.act(s.txt('Door closes — after 2 beats').first(),'focus calling area (trigger)');
await s.press(key);await T.snapshot(s,'key-one',{details:{key,goInfo}});
await s.press(key);await T.snapshot(s,'key-two',{shot:true,export:true});
await T.edit(s,T.token(9));let field=T.field(s,'Note');await s.act(field,'C-009 Note');let before=await field.inputValue();
await s.press('Control+Home');await s.press('ArrowRight');await s.press('Space');let afterSpace=await field.inputValue();await s.press(key);let afterShortcut=await field.inputValue();
let focused=await field.evaluate(e=>document.activeElement===e);
await T.snapshot(s,'typing',{details:{before,afterSpace,afterShortcut,focused,key}});await T.save(s);
await T.snapshot(s,'note-saved',{export:true});await T.reopen(s,'receiver reopen');
await T.snapshot(s,'continued',{export:true,details:{inspect:await T.inspect(s,9)}})}
}
await s.finish();print('COMPLETED',s.alias,s.width,s.rec.steps.filter(e=>e.download).map(e=>e.state+'='+e.next+'·'+e.called.length).join(' '))}
catch(e){const err={step,at:iso(),message:e.message.slice(0,660),lastActions:s.LOG.slice(-4),rendered:await s.body(800).catch(()=>''),controls:await s.controls(14).catch(()=>[])};s.rec.interruptions??=[];err.screenshot='interruption-'+step+'-'+s.rec.interruptions.length+'.png';await s.shot(err.screenshot).catch(()=>{});s.rec.interruptions.push(err);s.save();print('INTERRUPTED',s.alias,s.width,err)}};
};
globalThis.playCore=async(alias,start=true)=>{if(start)await begin(alias,'core');aliasControls(alias);await all(s=>T.run(s));};
