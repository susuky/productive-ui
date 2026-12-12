module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
const backup=async(h,n)=>{await hit(h,/^Backup/);let f=await download(h,btn(h,/Export all decks/),n+'.json');await h.keyboard.press('Escape');return f}
w===1440?await key(g,btn(g,'Import CSV')):await hit(g,'Import CSV');await put(g,src(a,'french.csv'));await g.waitForTimeout(180);await id('csv-name').fill('French');await hit(g,'Preview');await snap(g,'preview');await hit(g,'Import');await snap(g,'imported')
await hit(g,'Show answer');await hit(g,/Got it/);await g.waitForTimeout(300);await snap(g,'studied');let before=JSON.parse(read(await backup(g,'studied-deck'))).decks[0];assert.equal(before.cards[0].level,1);assert(before.cards[0].due);mark('before',before.cards)
await hit(g,/Deck settings/);await hit(g,'Import CSV');let csv=file(a,w+'-corrected.csv');write(csv,read(src(a,'french.csv')).replace('小徑','林中小徑'));await put(g,csv,'#csv-file');await g.waitForTimeout(180);await hit(g,'Preview')
let s=await snap(g,'conflict');assert(s.text.includes('1 identical'));assert(s.text.includes('1 conflict'));await click(g,txt(g,'Use CSV'));await hit(g,'Apply');await g.waitForTimeout(220);await snap(g,'applied')
await g.reload();await g.waitForTimeout(180);let j=await backup(g,'fixed-deck');let after=JSON.parse(read(j)).decks[0];mark('after',after.cards);assert.deepEqual(after.cards,[{...before.cards[0],back:'林中小徑'},before.cards[1]]);assert.deepEqual(before.queue,after.queue)
let h=await page(a,w);await hit(h,'Import backup');await put(h,j);await hit(h,'Import');await h.waitForTimeout(220);await snap(h,'restored');let k=await backup(h,'transferred');assert.deepEqual(JSON.parse(read(k)).decks[0].cards,after.cards);await h.context().close()

}
