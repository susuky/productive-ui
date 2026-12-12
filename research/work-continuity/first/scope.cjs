module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
let empty=await page(a,w);await hit(empty,'Create a proposal');await snap(empty,'empty');await empty.context().close()
w===1440?await key(g,btn(g,'Try an example')):await hit(g,'Try an example')
let t=await snap(g,'original');assert(t.text.includes('USD 4,500.00'));await hit(g,'Revise')
await g.locator('select[id^=mode-]').last().selectOption({label:'Selected option'});t=await snap(g,'revised',true);assert(t.text.includes('USD 4,950.00'));assert(t.text.includes('+450.00'));mark('revision',t.text.slice(-230))
await g.reload();await g.waitForTimeout(220);assert((await body(g)).includes('USD 4,950.00'))
await tap('main-menu-trigger');let f=await download(g,txt(g,'Export all proposals'),'versions.json');let data=JSON.parse(read(f));assert.equal(data.proposals.length,2);assert.notEqual(data.proposals[0].id,data.proposals[1].id);mark('versions',data.proposals.map(e=>e.title))
let h=await page(a,w);await put(h,f);await hit(h,'Import proposals');await h.waitForTimeout(300);await snap(h,'imported');await click(h,h.locator('#library-button'));let li=await snap(h,'versions');assert(li.text.includes('Original · Morrow Coffee'));assert(li.text.includes('Revision 1 · Morrow Coffee'));mark('library',li.text.slice(-205))
for (let [label,name,amt] of [['Original · Morrow Coffee','original','4,500.00'],['Revision 1 · Morrow Coffee','revision','4,950.00']]){
 if(name==='revision')await click(h,h.locator('#library-button'));await click(h,txt(h,label));await hit(h,'Client preview');await snap(h,name+'-preview',true)
 await hit(h,/Print/);let text=await pdf(h,name);mark(name+'-pdf',text.slice(-510));assert(text.includes(amt));if(name==='original')assert(!text.includes('4,950.00'));await hit(h,'Edit')
}await h.context().close()

}
