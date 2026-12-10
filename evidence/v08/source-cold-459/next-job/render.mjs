import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const [modelFile=path.join(here,'model.json'),outDir=path.join(here,'output')]=process.argv.slice(2);
const model=JSON.parse(await fs.readFile(modelFile,'utf8'));
const profile=JSON.parse(await fs.readFile(path.join(here,'profile.json'),'utf8'));
const c=profile.colors,fonts=profile.fonts;
const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
const txt=(x,y,value,size=16,kind='body',color=c.ink,anchor='start',extra='')=>'<text x="'+x+'" y="'+y+'" font-family="'+esc(fonts[kind])+'" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'" '+extra+'>'+esc(value)+'</text>';
const line=(x1,y1,x2,y2,color=c.muted,dash='',arrow=false)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+(arrow?1.5:1)+'" '+(dash?'stroke-dasharray="'+dash+'" ':'')+(arrow?'marker-end="url(#arrow)"':'')+'/>';
const route=(d,color=c.muted,marker='arrow',dash='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="1.5" marker-end="url(#'+marker+')" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>';
const label=(x,y,value,width=120)=>'<rect x="'+(x-width/2)+'" y="'+(y-15)+'" width="'+width+'" height="20" fill="'+c.paper+'"/>'+txt(x,y,value,12,'mono',c.muted,'middle');
const defs='<defs><marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="'+c.muted+'"/></marker><marker id="arrow-accent" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="'+c.accent+'"/></marker><marker id="arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0,8 3,0 6" fill="'+c.muted+'"/></marker><marker id="arrow-open" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polyline points="0 0,8 3,0 6" fill="none" stroke="'+c.muted+'" stroke-width="1.2"/></marker></defs>';
const start=(slug,title,desc,height)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 '+height+'" role="img" aria-labelledby="'+slug+'-title '+slug+'-desc"><title id="'+slug+'-title">'+esc(title)+'</title><desc id="'+slug+'-desc">'+esc(desc)+'</desc>'+defs+'<rect width="1200" height="'+height+'" fill="'+c.paper+'"/>';
const title=(heading,subtitle)=>txt(48,64,heading,40,'title')+txt(48,96,subtitle,16,'body',c.muted);
const owner=name=>model.actors[name];
const wrap=(value,limit)=>String(value).split(/\s+/).reduce((lines,word)=>{const last=lines.length-1;if(last>=0&&(lines[last]+' '+word).length<=limit)lines[last]+=' '+word;else lines.push(word);return lines;},[]);
const fullFlow=model.flow.map(item=>owner(item.owner)+': '+item.action+'. '+(item.id==='print'?model.job.copies+' copies. ':item.detail+'. ')+(item.id==='reserve'||item.id==='handoff'||item.id==='revise'?'Reservation '+model.reservation.id+'. ':'')).join(' ');
const notesSvg=(startY)=>txt(48,startY,'Client note',16,'body',c.ink,'start','font-weight="600"')+model.note.split('\n').map((value,i)=>txt(48,startY+30+i*24,value,16)).join('');
const box=(id,x,y,detailOverride)=>{
 const item=model.flow.find(f=>f.id===id),accent=id==='handoff',heading=id==='print'?'Print '+model.job.copies+' copies':item.action;
 return '<g id="step-'+id+'" data-owner="'+item.owner+'" data-next="'+esc(JSON.stringify(item.next))+'"><rect x="'+x+'" y="'+y+'" width="260" height="88" rx="4" fill="'+c.paper+'" stroke="'+(accent?c.accent:c.muted)+'" stroke-width="'+(accent?2:1)+'"/>'+wrap(heading,24).map((value,i)=>txt(x+20,y+26+i*20,value,16,'body',c.ink,'start','font-weight="600"')).join('')+wrap(detailOverride||item.detail,30).map((value,i)=>txt(x+20,y+62+i*16,value,12,'body',c.muted)).join('')+'</g>';
};
function swimlane(){
 let s=start('handoff',model.job.title+' · proof to press','Who owns each handoff, how corrections retain reservation '+model.reservation.id+', and how late approval releases it.',1280);
 s+=title(model.job.title,'Proof to press · '+model.job.spec+' · '+model.job.copies+' copies');
 s+=txt(48,128,'Slot '+model.reservation.id+' · '+model.reservation.slot,16)+txt(48,154,'Approve by '+model.reservation.deadline,16,'body',c.accent);
 s+=txt(210,194,model.actors.client+' · client',16,'body',c.ink,'middle','font-weight="600"')+txt(570,194,model.actors.coordinator+' · coordinator',16,'body',c.ink,'middle','font-weight="600"')+txt(930,194,model.actors.printer+' · printer',16,'body',c.ink,'middle','font-weight="600"');
 s+=line(392,208,392,1024,c.line)+line(752,208,752,1024,c.line);
 s+=route('M340 264 H440')+route('M440 288 H396 A8 8 0 0 0 388 296 V420 A8 8 0 0 1 380 428 H340');
 s+=route('M340 460 H440')+route('M584 488 V544 A8 8 0 0 1 576 552 H240 A8 8 0 0 1 232 544 V488');
 s+=route('M128 488 V636')+route('M340 680 H440')+route('M700 680 H800',c.accent,'arrow-accent');
 s+=route('M930 724 V828 A8 8 0 0 1 922 836 H700');
 s+=route('M80 444 H48 A8 8 0 0 0 40 452 V1000 A8 8 0 0 0 48 1008 H440',c.muted,'arrow','5,4');
 s+=label(390,444,'CORRECT',74)+label(408,536,'REVISED PROOF',132);
 s+=label(236,580,'APPROVE IN TIME',172)+label(390,664,'APPROVED',78)+label(750,664,'PRINT',64);
 s+=label(240,992,'DEADLINE PASSES',180);
 s+=box('manuscript',80,232)+box('reserve',440,232,'First proof · '+model.reservation.id);
 s+=box('review',80,400)+box('revise',440,400);
 s+=box('approve',80,636)+box('handoff',440,636,model.reservation.id+' · same reserved slot')+box('print',800,636);
 s+=box('collect',440,792)+box('release',440,964,'Tell '+model.actors.client+' · request a new slot');
 s+=txt(780,992,'After release',16,'body',c.ink,'start','font-weight="600"')+txt(780,1018,'A late approval never restores',16)+txt(780,1042,'the released reservation.',16);
 s+=notesSvg(1110);
 return s+'</svg>';
}
function sequenceProof(){
 let s=start('proof-sequence',model.job.title+' · the proof loop','Manuscript and proof messages between the client, coordinator and printer; every correction keeps the same reservation.',664);
 s+=title('The proof loop',model.job.title+' · '+model.job.spec+' · '+model.job.copies+' copies');
 s+=txt(48,126,'Slot '+model.reservation.id+' · '+model.reservation.slot,16);
 for(const [i,key]of ['client','coordinator','printer'].entries()){const x=240+i*360;s+=line(x,188,x,620,c.line,'3,3')+'<rect x="'+(x-100)+'" y="148" width="200" height="40" rx="4" fill="'+c.paper+'" stroke="'+c.muted+'"/>'+txt(x,174,owner(key),16,'body',c.ink,'middle','font-weight="600"');}
 const msg=(from,to,y,value,dashed=false)=>label((from+to)/2,y-16,value,Math.min(340,value.length*7.5+16))+line(from,y,to,y,c.muted,dashed?'5,4':'',true);
 s+=msg(240,600,244,'Send manuscript')+msg(600,960,308,'Reserve '+model.reservation.id)+msg(600,240,372,'Send first proof',true);
 s+='<rect x="144" y="408" width="544" height="184" rx="4" fill="none" stroke="'+c.muted+'"/>'+txt(160,432,'LOOP',12,'mono')+txt(216,432,'Corrections keep the same reserved slot',12,'body',c.muted);
 s+=msg(240,600,492,'Request corrections')+msg(600,240,564,'Return corrected proof',true);
 s+=txt(48,644,'Repeat until approval or '+model.reservation.deadline+'.',16,'body',c.accent);
 return s+'</svg>';
}
function sequenceOutcome(){
 let s=start('outcome-sequence',model.job.title+' · approval or expiry','Approval before the deadline sends the proof and original slot to print; expiry releases it and requires a new reservation.',704);
 s+=title('Approval or expiry','Approval deadline · '+model.reservation.deadline);
 for(const [i,key]of ['client','coordinator','printer'].entries()){const x=240+i*360;s+=line(x,168,x,620,c.line,'3,3')+'<rect x="'+(x-100)+'" y="128" width="200" height="40" rx="4" fill="'+c.paper+'" stroke="'+c.muted+'"/>'+txt(x,154,owner(key),16,'body',c.ink,'middle','font-weight="600"');}
 s+='<rect x="144" y="200" width="912" height="408" rx="4" fill="none" stroke="'+c.muted+'"/>'+txt(160,224,'ALT',12,'mono')+txt(216,224,'Approval received before deadline',12,'body',c.muted)+line(152,432,1048,432,c.line,'4,3');
 const msg=(from,to,y,value,color=c.muted,marker='arrow',dashed=false)=>label((from+to)/2,y-16,value,Math.min(340,value.length*7.5+16))+route('M'+from+' '+y+' H'+to,color,marker,dashed?'5,4':'');
 s+=msg(240,600,280,'Approve final proof')+msg(600,960,344,'Proof + '+model.reservation.id,c.accent,'arrow-accent');
 s+=msg(960,600,408,'Print '+model.job.copies+'; Rowan arranges collection',c.muted,'arrow',true);
 s+=txt(160,460,'No approval by deadline',12,'body',c.muted);
 s+=msg(600,960,516,'Release '+model.reservation.id,c.muted,'arrow-open',true)+msg(600,240,584,'Tell client; request a new slot',c.muted,'arrow-open',true);
 s+=txt(48,652,'After release, an old approval never reactivates the reserved slot.',16,'body',c.ink);
 return s+'</svg>';
}
function page(kind,svgs){
 const story='<ol id="text-handoff" class="text-flow">'+model.flow.map(item=>'<li><strong>'+esc(owner(item.owner))+': '+esc(item.id==='print'?'Print '+model.job.copies+' copies':item.action)+'</strong><p>'+esc(item.detail)+'. '+(item.id==='revise'?'Return the corrected proof to '+esc(model.actors.client)+'. Repeat this loop while keeping '+esc(model.reservation.id)+'.':item.id==='reserve'?'First proof goes to '+esc(model.actors.client)+'.':item.id==='handoff'?'Send both to '+esc(model.actors.printer)+'.':item.id==='release'?esc(model.expiry):'')+'</p></li>').join('')+'</ol>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(model.job.title)+' · '+kind+'</title><style>*{box-sizing:border-box}html{color:'+c.ink+';background:'+c.paper+';font-family:'+fonts.body+'}body{margin:0}main{max-width:1280px;min-width:0;margin:auto;padding:24px 32px 48px}header{display:flex;align-items:center;justify-content:space-between;gap:24px;padding-bottom:16px;border-bottom:1px solid '+c.line+'}header strong{font-size:20px;letter-spacing:-.5px}a{color:'+c.accent+';text-underline-offset:4px}a:focus-visible,summary:focus-visible,.diagram-container:focus-visible{outline:3px solid '+c.accent+';outline-offset:4px}.diagram-container{width:100%;overflow-x:auto;margin:20px 0;min-width:0}svg{display:block;width:100%;min-width:1200px;height:auto}details{border-top:1px solid '+c.line+';padding:16px 0}summary{cursor:pointer;font-weight:600;padding:8px 0}.text-flow{padding-left:24px;max-width:780px}.text-flow li{margin-bottom:20px;line-height:1.55}.text-flow p{margin:4px 0}.note{max-width:850px;white-space:pre-wrap;line-height:1.65}footer{border-top:1px solid '+c.line+';padding-top:16px;display:flex;gap:20px;flex-wrap:wrap;font-size:14px}@media(max-width:600px){main{padding:16px}header{gap:12px}header strong{font-size:18px}}@media print{main{padding:0;max-width:none}header,footer,details{display:none}.diagram-container{overflow-x:visible;margin:0;break-inside:avoid}svg{min-width:0;width:100%}}</style></head><body><main><header><strong>'+esc(model.actors.printer)+'</strong><a href="#text-handoff">Read handoff</a></header>'+svgs.map((svg,i)=>'<div class="diagram-container" tabindex="0" aria-label="'+esc(kind)+' diagram '+(i+1)+', scroll horizontally on small screens">'+svg+'</div>').join('')+(kind==='Sequence'?'<section><h2>Client note</h2><p class="note">'+esc(model.note)+'</p></section>':'')+'<details><summary>Text handoff</summary><p><strong>'+esc(model.job.title)+'</strong> · '+esc(model.job.spec)+' · '+model.job.copies+' copies</p><p>Slot '+esc(model.reservation.id)+': '+esc(model.reservation.slot)+'<br>Approve by '+esc(model.reservation.deadline)+'</p>'+story+'<h3>Client note</h3><p class="note">'+esc(model.note)+'</p></details><footer><a href="model.json">Editable source</a><a href="profile.json">Print profile</a></footer></main></body></html>';
}
await fs.mkdir(outDir,{recursive:true});
for(const [name,content]of [['swimlane.html',page('Swimlane',[swimlane()])],['sequence.html',page('Sequence',[sequenceProof(),sequenceOutcome()])],['sequence-proof.html',page('Sequence proof',[sequenceProof()])],['sequence-outcome.html',page('Sequence outcome',[sequenceOutcome()])],['model.json',JSON.stringify(model,null,2)+'\n'],['profile.json',JSON.stringify(profile,null,2)+'\n']])await fs.writeFile(path.join(outDir,name),content);
console.log(JSON.stringify({model:modelFile,outDir,job:model.job,reservation:model.reservation,files:['swimlane.html','sequence.html','sequence-proof.html','sequence-outcome.html','model.json','profile.json']}));
