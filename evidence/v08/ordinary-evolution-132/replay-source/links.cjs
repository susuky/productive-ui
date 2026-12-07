return (async()=>{
 const w=JSON.parse(read(O+'/stillwork-workspace-complete-original.json')).workspace,docs=JSON.parse(read(O+'/stillwork-documents-complete-original.json')).notes,rows=[];
 for(const viewport of [{width:1440,height:960},{width:390,height:480}])for(const ticket of w.tickets){
  await clearScale();await page.setViewportSize(viewport);await selectConversation(ticket.id);
  const factor=viewport.width===1440?1:2,label='stillwork-link-'+ticket.id+'-'+viewport.width+'-'+factor+'x';
  const fonts=await scale(viewport,factor,label+'-conversation');
  const before={subject:await page.locator('.thread-content>h2').textContent(),body:await page.locator('.original-message').textContent(),draft:await page.locator('#reply-text').inputValue(),replies:await page.locator('.sent-message>p').allTextContents()};
  const linked=docs.find(n=>n.conversationId===ticket.id);
  const primary=page.locator('.thread-top>[data-open-linked-note]');
  const visibleBefore=await primary.isVisible(),control=await primary.getAttribute('data-open-linked-note');
  await primary.click();
  const mountFonts=await scale(viewport,factor,label+'-mounted-document');
  const actual={title:await page.locator('#note-title').inputValue(),body:await page.locator('#note-body').inputValue()};
  const expected={title:linked.title,body:linked.body};
  const documentDiff=compare(expected,actual),conversationDiff=compare({subject:ticket.subject,body:ticket.body,draft:ticket.draft,replies:ticket.replies},before);
  await page.locator('#open-linked-conversation').click();
  const returnedFonts=await scale(viewport,factor,label+'-returned-conversation');
  const returned={subject:await page.locator('.thread-content>h2').textContent(),body:await page.locator('.original-message').textContent(),draft:await page.locator('#reply-text').inputValue(),replies:await page.locator('.sent-message>p').allTextContents()};
  const row={viewport,factor,fonts,mountFonts,returnedFonts,visibleBefore,control,noteId:linked.id,conversationId:ticket.id,clicksToOpen:1,before,expected,actual,returned,conversationDiff,documentDiff,returnDiff:compare(before,returned)};
  save(label+'.json',row);rows.push({viewport,factor,visibleBefore,control,noteId:linked.id,conversationId:ticket.id,conversationDiff,documentDiff,returnDiff:row.returnDiff,mismatches:[fonts?.mismatches||0,mountFonts?.mismatches||0,returnedFonts?.mismatches||0]});
 }
 save('stillwork-two-way-links.json',rows);return rows;
})();