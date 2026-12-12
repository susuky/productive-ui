const {launch}=require('./observe.cjs');
const fs=require('fs'),{execFileSync}=require('child_process');
launch(async({fresh,out,snap,save,offline,log})=>{
 const p=await fresh('apps/scope');
 const attr=(k,v)=>'['+k+'="'+v+'"]';
 const act=(a,q=p)=>q.locator(attr('data-action',a)+':visible').first();
 const proposal=(k)=>p.locator(attr('data-p-field',k)+':visible').last();
 const item=(n,k)=>p.locator(attr('data-item-field',k)).nth(n);
 const amt=async(label)=>log(label,await p.locator('.grand-total').textContent(),await p.locator('.cost-breakdown').innerText());
 const print=async(q,name)=>{
  const file=out+'/'+name+'.pdf';
  await q.pdf({path:file,format:'A4',printBackground:true});
  log(name,execFileSync('pdftotext',['-layout',file,'-'],{encoding:'utf8'}));
  execFileSync('pdftoppm',['-scale-to','840','-jpeg','-singlefile',file,out+'/'+name]);
 };
 await act('new').press('Enter');await snap(p,'scope-blank');
 await p.keyboard.type('Portrait session');
 await proposal('clientName').fill('Harbor Cycling');
 await act('details').click();await proposal('clientContact').fill('Evan Hsu · evan@harbor.example');
 await proposal('authorName').fill('Willow Studio');await proposal('authorContact').fill('info@willow.example');
 await p.keyboard.press('Escape');
 await act('add-item').press('Enter');await item(0,'name').fill('Studio fee');await item(0,'quantity').fill('2.5');await item(0,'unitPrice').fill('125.25');await amt('included');
 await act('add-item').click();await item(1,'name').fill('Additional prints');await item(1,'quantity').fill('3');await item(1,'unitPrice').fill('14.25');await item(1,'mode').selectOption('optional');await amt('optional');
 await item(1,'mode').selectOption('selected');await amt('selected');
 await proposal('notes').fill('Net 30 days from delivery.');
 await snap(p,'scope-priced');
 await p.locator('.item-tools summary').first().click();await act('delete-item').click();await amt('deleted');
 await offline(p);await act('undo').press('Enter');await amt('restored');
 await p.locator('#main-menu-trigger').press('Enter');await act('duplicate').press('Enter');
 await proposal('clientName').fill('Summit Gym');await proposal('title').fill('Boxing portrait');
 await item(0,'unitPrice').fill('150');await amt('copy');
 await snap(p,'scope-copy');
 await act('preview').click();await snap(p,'scope-preview');
 await p.evaluate(()=>{window.addEventListener('beforeprint',()=>document.documentElement.dataset.didPrint='yes')});
 await act('print').click();log('beforeprint',await p.locator('html').getAttribute('data-did-print'));await print(p,'scope-copy-client');
 await act('edit').click();await act('details').click();await proposal('clientContact').fill('Kim Wu · kim@summit.example');await p.keyboard.press('Escape');
 await p.locator('#main-menu-trigger').click();const f=await save(p,()=>act('export').click(),'original');
 const raw=JSON.parse(fs.readFileSync(f));log('backup',raw.proposals.map(({clientName,clientContact,groups})=>[clientName,clientContact,groups[0].items[0].unitPrice]));
 for(const w of [390,320]){
  const q=await fresh('apps/scope',w);
  const [fc]=await Promise.all([q.waitForEvent('filechooser'),act('import',q).tap()]);await fc.setFiles(f);await act('confirm-import',q).tap();
  await snap(q,'scope-import-'+w);await q.reload();await q.locator('#library-button').tap();await snap(q,'scope-library-'+w);await q.locator('.proposal-list-item').first().tap();
  await act('preview',q).tap();await snap(q,'scope-mobile-preview-'+w);log('mobile original',await q.locator('#client-proposal').innerText());
  await q.evaluate(()=>scrollTo(0,400));await snap(q,'scope-items-'+w);
  await act('edit',q).tap();await q.locator('[data-item-field="unitPrice"]').last().fill('15.25');await snap(q,'scope-edit-'+w);
  await offline(q);log('reloaded total',await q.locator('.mobile-total').innerText());await q.context().close();
 }
 await p.locator('#library-button').click();await p.locator('.proposal-list-item').first().click();await item(0,'unitPrice').fill('-45');await snap(p,'scope-invalid');await act('add-item').click();log('after add invalid',await item(0,'unitPrice').inputValue(),await p.locator('input:invalid').count());
});

