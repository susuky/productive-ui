module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
let empty=await page(a,w);await hit(empty,'Start a receipt');await empty.locator('#name').fill('Weeknight');await empty.getByLabel('Diner name').first().fill('Amy');await empty.getByLabel('Diner name').last().fill('Bert');await hit(empty,'Start receipt');await snap(empty,'empty');await empty.context().close()
await put(g,src(a,'sample.json'));await id('discount').waitFor();await snap(g,'imported',true)
let f=await download(g,id('export'),'noodles.csv')
const decimal=f=>JSON.parse(cp.execFileSync('python3',[p.join(E,'verify_cents.py'),f],{encoding:'utf8'}))
let rows=decimal(f);mark('decimal',rows);write(file(a,w+'-decimal.json'),rows)
w===1440?await key(g,id('discount')):await tap('discount');await id('value').fill('4.01');await hit(g,'Apply discount');let state=await snap(g,'difference',true);assert(state.text.includes('$1.01 short'));assert(await id('export').isDisabled());await tap('undo');assert(await id('export').isEnabled())
await hit(g,/Crispy duck/);await id('dish').fill('Crispy duck platter');await hit(g,'Save item');await g.reload();await snap(g,'reloaded',true);assert((await body(g)).includes('Crispy duck platter'));await tap('files')
let j=await download(g,id('backup'),'receipt.json');let h=await page(a,w);await put(h,j);await h.locator('#discount').waitFor();await snap(h,'restored',true);assert((await body(h)).includes('Crispy duck platter'));let f2=await download(h,h.locator('#export'),'transferred.csv');assert.equal(read(f).replace('Crispy duck','Crispy duck platter'),read(f2));mark('restored','Crispy duck platter')
await h.context().close()

}
