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
 await pdf('repeat-print',true);await pdf('repeat-clean',false);
 await p.emulateMedia({media:null});await p.locator('[data-action=edit]').click();
 for(let i=0;i<12;i++){
   await p.locator('[data-action="add-item"]').last().click();await p.locator('[data-item-field="name"]').last().fill('Editing session '+(i+1));await p.locator('[data-item-field="unitPrice"]').last().fill('179');await p.locator('[data-item-field="mode"]').last().selectOption('optional');
 }
 await pdf('multipage-print',true);await pdf('multipage-clean',false);
 });
