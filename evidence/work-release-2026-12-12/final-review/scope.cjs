const fs=require("fs"),{execFileSync}=require('child_process');
require('./run.cjs')('scope',async ({newctx,ctx,p,base,dir,mob,width,height,events,L,act,fill,wait,ev,save,shot,dl,go,offline,log})=>{
await go('/apps/scope/');await shot('welcome');
const a=x=>'[data-action="'+x+'"]',f=x=>'#editor [data-p-field="'+x+'"]',i=x=>'[data-item-field="'+x+'"]',tab=k=>p.keyboard.press(k),data=async()=>{await wait(70);return ev(()=>JSON.parse(localStorage.getItem('scope.workspace.v1')))};
const pdf=async(n)=>{const file=dir+'/'+n;await p.pdf({path:file+'.pdf',preferCSSPageSize:true,printBackground:true});execFileSync('pdftotext',['-layout',file+'.pdf',file+'.txt']);const txt=fs.readFileSync(file+'.txt','utf8');return [txt.split('\f').slice(0,-1).map(x=>x.trim().length),txt.includes('oslo@second.example'),txt.includes('initial@first.example')]};
await act('#start '+a('new')); await fill('#proposal-title','Atlas brand refresh');await fill(f('clientName'),'First studio');await fill(f('clientContact'),'initial@first.example');await act(a('details'));await fill('#dialog [data-p-field="authorName"]','Mina Lin');await fill('#dialog [data-p-field="authorContact"]','mina@atlas.example');await act('.dialog-footer '+a('close-dialog'));
await act(a('add-item'));await wait();await fill(i('name'),'Site refresh');await fill(i('quantity'),'3');await fill(i('unitPrice'),'240.25');await fill('#terms','Pay 40% on approval.');await fill('#exclusions','Web hosting');await shot('priced',true);
await act('#main-menu-trigger');await shot('copy-menu');await act(a('duplicate'));await shot('copy');log.clientFields=[await L(f('clientName')).inputValue(),await L(f('clientContact')).inputValue(),await ev(()=>document.activeElement.dataset.pField),await L(f('clientContact')).boundingBox()];await fill(f('clientName'),'Second studio');await fill(f('clientContact'),'oslo@second.example');await p.reload();await wait();
log.records=(await data()).proposals.map(pro=>[pro.clientName,pro.clientContact,pro.groups[0].items[0].unitPrice]);await act(a('preview'));await shot('copy-preview',true);log.copyPDF=await pdf('copy');
await act(a('edit'));
let unit=L(i('unitPrice'));
for(const method of ['paste','type']){
await act(i('unitPrice'));await tab('Control+a');
if(method==='paste'){await ev(()=>navigator.clipboard.writeText('123.456'));await tab('Control+v')}else{await p.keyboard.type('123.456',{delay:35})}
await wait();await shot(method+'-price');await act(a('add-item'));await wait(120);await shot(method+'-attempt');
log[method]=await ev(()=>{const input=document.querySelector('[data-item-field=unitPrice]'),error=document.querySelector('.field-error');return [input.value,input.validationMessage,input===document.activeElement,document.querySelectorAll('.deliverable').length,error.innerText,error.hidden,error.getBoundingClientRect().bottom,document.querySelector('.mobile-total').getBoundingClientRect().top,document.querySelector('.grand-total').innerText]});
log[method+'-stored']=(await data()).proposals[1].groups[0].items[0].unitPrice;
await unit.first().fill('123.45');await act(a('preview'));await shot(method+'-recovery');log[method+'-fixed']=await L('.paper-grand').innerText();await act(a('edit'));
}
const add=async(n,long=false)=>{await act(a('add-item'));await wait(40);await L(i('name')).last().fill((n===2?'Extra summer launch':'Item '+n));if(n!==2)await L(i('description')).last().fill(long?'Editorial concepts, high-resolution art, and three feedback rounds. Includes source files for mobile, signage, print and social media.':'Artwork and two edits.');await L(i('unitPrice')).last().fill(String(n*100));if(n===2)await L(i('mode')).last().selectOption('optional')};
for(let n=2;n<=4;n++)await add(n);await act(a('preview'));await shot('four-preview',true);log.fourPDF=await pdf('four');await act(a('edit'));await p.reload();await wait(90);
const tabs=[];
for(const key of ['Tab','Shift+Tab']){
for(let sequence=0;sequence<62;sequence++){
await tab(key);await ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));const entry=await ev(()=>{const e=document.activeElement,r=e.getBoundingClientRect(),bar=document.querySelector('.mobile-total').getBoundingClientRect(),mid=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return [e.tagName,e.id||e.dataset.pField||e.dataset.itemField||e.dataset.action||e.getAttribute('aria-label'),Math.round(r.top),Math.round(r.bottom),Math.round(bar.top||innerHeight),!!(mid&&e.contains(mid)),e.outerHTML.slice(0,90)]});tabs.push([key,...entry]);if(entry[0]==='BODY')break;
if(entry[2]<0||entry[3]>entry[4]||!entry[5])await shot('focus-'+tabs.length)
}
}
save('keyboard',tabs);log.keys=[tabs.length,tabs.filter(([k,tag,x,t,b,limit,h])=>tag!=='BODY'&&(t<0||b>limit||!h)).map(row=>row.slice(0,7))];
await act('#main-menu-trigger');await dl(a('export'),'proposals');
await act('#library-button');await act('.proposal-list-item:first-child');await wait(150);log.original=[await L(f('clientName')).inputValue(),await L(f('clientContact')).inputValue(),await unit.inputValue()];await shot('original');
await act('#library-button');await act('.proposal-list-item:last-child');await wait(150);
if(width===1440){for(let n=5;n<=25;n++)await add(n,true);await act(a('preview'));log.longPDF=await pdf('long');await act(a('edit'))}
await L('#locale').selectOption('zh-Hant');await shot('zh');await offline();await shot('offline');log.offlineClient=await L(f('clientName')).inputValue()
});
