module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
const geom=async h=>h.locator('#board polygon').evaluateAll(els=>els.map(e=>e.getAttribute('points').split(' ').map(pair=>pair.split(',').map(Number))))
const area=pts=>Math.abs(pts.reduce((sum,[x,y],i)=>{let [u,v]=pts[(i+1)%pts.length];return sum+x*v-y*u},0))/2
let initial=await geom(g);assert.equal(area(initial[0]),35);mark('initial',initial)
if(w===1440){await id('board').focus();for(let k of ['Enter',...Array(5).fill('ArrowDown'),'Enter'])await g.keyboard.press(k)}
else{await id('board').scrollIntoViewIfNeeded();for(let y of [2,7]){let pt=await id('board').evaluate((el,y)=>{let p=new DOMPoint(4,y).matrixTransform(el.getScreenCTM());return [p.x,p.y]},y);await g.touchscreen.tap(...pt)}}
await snap(g,'cut');let split=await geom(g);mark('cut',split);assert.deepEqual(split.map(area),[27.5,7.5]);await tap('undo');assert.deepEqual(await geom(g),initial);await snap(g,'undone')
await put(g,src(a,'sample.json'));await btn(g,'Move right').waitFor();await snap(g,'sample');mark('loaded',await geom(g))
for(let i=0;i<8;i++){if(w===1440){await id('board').focus();await g.keyboard.press('ArrowRight')}else await hit(g,'Move right')}
let final=await geom(g);mark('reassembled',final);assert.deepEqual(final.map(area),[27.5,7.5]);assert.deepEqual(final[0],[[4,2],[11,2],[8,7],[4,7]]);assert.deepEqual(final[1],[[11,2],[11,7],[8,7]])
await snap(g,'before-guess',true);await id('guess').fill('35');await hit(g,'Check');let solved=await snap(g,'solved',true);mark('verdict',solved.text.slice(-225))
await g.reload();await snap(g,'reload');assert.deepEqual(await geom(g),final);assert.equal(await id('guess').inputValue(),'35')
await tap('files');let j=await download(g,id('transfer'),'solved.json')
let h=await page(a,w);await put(h,j);await btn(h,'Move right').waitFor();assert.deepEqual(await geom(h),final);await snap(h,'transfer')
for(let variant of ['question','solution']){await click(h,h.locator('#print'));await click(h,h.locator('#'+variant));let output=await pdf(h,variant);mark('pdf '+variant,output.slice(-290));assert.equal(output.includes('35 square units'),variant==='solution');assert.equal(output.includes('Explain your reasoning.'),variant==='question')}
await h.context().close()

}
