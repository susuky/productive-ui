module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
const transfer=h=>h.locator('summary[aria-label=Transfer]'),switchTo=async(h,t)=>{if(w!==1440)await click(h,h.locator('summary[aria-label^=Workspace]'));await hit(h,t)}
async function loadWs(h,f){await click(h,transfer(h));let [fc]=await Promise.all([h.waitForEvent('filechooser'),click(h,h.locator('#import-workspace'))]);await fc.setFiles(f);await click(h,h.locator('#confirm-notes-import'));await h.waitForTimeout(220)}
await loadWs(g,p.resolve('scripts/fixtures/stillwork-workspace.json'));await click(g,btn(g,/Leo Martin/));await snap(g,'ticket')
let msg='The CSV contains only the current view. I will prepare a separate archive export.'
await id('reply-text').fill(msg);await switchTo(g,'Documents');await snap(g,'writing');await switchTo(g,'Conversations');await snap(g,'resumed')
mark('return',[(await body(g)).includes('#1041'),await id('reply-text').inputValue()]);assert((await body(g)).includes('#1041'));assert.equal(await id('reply-text').inputValue(),msg)
w===1440?await key(g,id('reply-text'),'Control+Enter'):await tap('send-reply')
await snap(g,'reply');assert((await body(g)).includes(msg));await click(g,g.locator('summary[aria-label="Conversation actions"]'));await tap('archive-ticket');await snap(g,'archived');await hit(g,'Undo');await snap(g,'undo');mark('undo',(await body(g)).slice(-390))
await g.reload();await snap(g,'reload');await click(g,transfer(g));let j=await download(g,id('export-workspace'),'workspace.json');let t=JSON.parse(read(j)).workspace.tickets.find(t=>t.id===1041);mark('exported',t);assert.notEqual(t.status,'archived');assert.equal(t.replies.length,1);assert(JSON.stringify(t.replies).includes(msg));assert(!t.draft)
let h=await page(a,w);await loadWs(h,j);if(!(await body(h)).includes('#1041'))await click(h,btn(h,/Leo Martin/));await snap(h,'transfer');assert((await body(h)).includes(msg));await h.context().close()

}
