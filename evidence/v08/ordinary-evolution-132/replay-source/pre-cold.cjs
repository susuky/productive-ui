return (async()=>{
 await clearScale();await page.setViewportSize({width:1440,height:960});await goto('stillwork','B');
 await exportNative('stillwork','stillwork-B-before-cold.json');await exportNative('notes','stillwork-B-documents-before-cold.json');
 const swDiff=diffNative(O+'/stillwork-workspace-complete-original.json',E+'/stillwork-B-before-cold.json','stillwork-B-before-cold-original');const docsDiff=diffNative(O+'/stillwork-documents-complete-original.json',E+'/stillwork-B-documents-before-cold.json','stillwork-B-documents-before-cold-original');
 await selectConversation(2);await download(page.locator('[data-download-reply="0"]'),'stillwork-B-reply2-before-cold.txt');
 await goto('bookshop','B');await exportNative('bookshop','bookshop-B-before-cold.json');const bkDiff=diffNative(O+'/bookshop-before-cold.json',E+'/bookshop-B-before-cold.json','bookshop-B-before-cold-original');
 const data=JSON.parse(read(O+'/bookshop-before-cold.json')).data,records=[];
 await page.locator('#navDesk').click();
 for(const r of data.reservations){
  await page.locator('.customer-button[data-id="'+r.id+'"]').click();const actual={name:await page.locator('.reader-name').textContent(),notes:await page.locator('.full-notes').textContent(),contact:await page.locator('.contact-line').textContent()};records.push({id:r.id,expected:{name:r.name,notes:r.notes,contact:r.contact},actual,diff:compare({name:r.name,notes:r.notes,contact:r.contact},actual)});
  await download(page.getByRole('button',{name:'下載預留單',exact:true}),'bookshop-B-'+r.id+'-before-cold.txt');await page.getByRole('button',{name:'關閉',exact:true}).click();
 }
 save('bookshop-B-before-cold-full-records.json',records);
 await page.locator('#navShelf').click();const book=data.books.find(b=>b.id==='book-1');await page.locator('.book-title-button').filter({hasText:book.title}).click();const actualBook={title:await page.locator('.book-detail-title').textContent(),description:await page.locator('.detail-description').textContent(),coverVisible:await page.locator('#modal .cover').isVisible()};save('bookshop-B-before-cold-authored-book.json',{expected:{title:book.title,description:book.description},actual:actualBook});await page.getByRole('button',{name:'關閉',exact:true}).click();
 await goto('photography','B');await page.locator('a[href="credits.html"]').click();await settle();save('photography-B-credits-online-view.json',await snap());
 return{swDiff:swDiff.map(x=>x.path),docsDiff:docsDiff.map(x=>x.path),bkDiff:bkDiff.map(x=>x.path),recordDiffs:records.map(x=>({id:x.id,diff:x.diff})),book:{titleExact:actualBook.title===book.title,descriptionExact:actualBook.description===book.description,coverVisible:actualBook.coverVisible},creditDownloads:await page.locator('a[download],button').evaluateAll(es=>es.map(e=>({text:e.innerText,id:e.id,href:e.getAttribute('href'),download:e.getAttribute('download')}))),contexts:Object.keys(contexts)};
})();