const {launch}=require('./observe.cjs'),{execFileSync}=require('child_process');
launch(async({fresh,out,snap,log})=>{
 const p=await fresh('apps/scope');
 await p.locator('[data-action=sample]:visible').click();await p.locator('[data-action=preview]').click();await p.emulateMedia({media:'print'});
 log('render layout',await p.evaluate(()=>[document.documentElement,document.body,document.querySelector('#app'),document.querySelector('.paper'),document.querySelector('.paper-notes')].map(n=>[n.tagName,n.className,getComputedStyle(n).backgroundColor,getComputedStyle(n).display,n.getBoundingClientRect().height])));
 const pdf=async(name,bg)=>{
   const file=out+'/scope-'+name+'.pdf';await p.pdf({path:file,format:'A4',printBackground:bg});const pages=execFileSync('pdftotext',['-layout',file,'-'],{encoding:'utf8'}).split('\f').filter(Boolean);
   log(name,bg,pages.map(txt=>[txt.length,txt.trim().split('\n').slice(0,2).join(' ').replace(/\s+/g,' '),txt.trim().split('\n').slice(-2).join(' ').replace(/\s+/g,' ')]));
   execFileSync('pdftoppm',['-scale-to','840','-jpeg',file,out+'/scope-'+name]);
 };
 await pdf('sample-print',true);await pdf('sample-clean',false);
 await p.emulateMedia({media:'screen'});await p.locator('[data-action=edit]').click();
 for(let i=0;i<12;i++){
   await p.locator('[data-action="add-item"]').last().click();await p.locator('[data-item-field="name"]').last().fill('Editing session '+(i+1));await p.locator('[data-item-field="unitPrice"]').last().fill('179');await p.locator('[data-item-field="mode"]').last().selectOption('optional');
 }
 await pdf('long-print',true);await pdf('long-clean',false);
 for(const w of [390,320]){
  const q=await fresh('apps/scope',w);await q.locator('[data-action=sample]:visible').tap();await q.waitForTimeout(200);
  for(let i=0;i<41;i++){
   await q.keyboard.press('Tab');await q.waitForTimeout(35);
   const info=await q.evaluate(()=>{const el=document.activeElement,b=el.getBoundingClientRect(),m=document.querySelector('.mobile-total').getBoundingClientRect();return [el.getAttribute('aria-label')||el.dataset.itemField||el.id||el.innerText?.slice(0,9),Math.round(b.top),Math.round(b.bottom),Math.round(m.top),document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('.mobile-total')!==null]});
   if(info[2]>info[3]){log(w,'overlap',i,info);if(info[4])await snap(q,'scope-tab-'+w+'-'+i)}
  }
  await q.context().close()
 }
});
