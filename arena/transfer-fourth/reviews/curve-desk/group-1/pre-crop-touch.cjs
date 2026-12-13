const {browserRun,openProduct,entries,sizes,fs,path}=require('./base.cjs'),flow=require('./flow.cjs'),{originalDesktop,fileFrom}=require('./handoff.cjs')
async function exercise(x){
const {p,ctx,sz,alias:a,snap,record,wait}=x,f=flow(x),{B,R,trigger}=f,h=sz[1],w=sz[0]
const session=await ctx.newCDPSession(p)
async function drag(xp,start,dy){
const send=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==="touchEnd"?[]:[{x:xp,y}]})
await send("touchStart",start);for(let i=1;i<=9;i++){await send('touchMove',start-dy*i/9);await p.waitForTimeout(13)}await p.waitForTimeout(105);await send('touchEnd');await wait(190);record('touch-drag',{x:xp,from:start,to:start-dy,view:(await f.active()).view})}
async function reach(l,label,nested=false){
for(let i=0;i<10;i++){
let b=await l.boundingBox();if(!b)throw Error("invisible "+label)
let top=b.y,bottom=b.y+b.height,center=b.y+b.height/2,xp=b.x+b.width/2,hit=await l.evaluate(el=>{let b=el.getBoundingClientRect(),a=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return !!a&&(el.contains(a)||a.contains(el)||a.closest("label")?.control===el)})
if(top>=0&&bottom<=h&&hit){record("fully visible",{label,b});return [xp,center]}
if(nested&&center>=155&&bottom<=h-4&&!hit){
let near=await f.field("s3").boundingBox(),start=Math.min(h-46,Math.max(180,near.y+near.height/2));await drag(84,start,Math.min(155,start-40));continue}
let down=bottom>h||center>h/2,dist=down?Math.max(115,bottom-h+96):Math.max(125,110-top)
await drag(6,down?h-35:88,(down?1:-1)*Math.min(h-142,Math.round(dist)))}
throw Error("cannot visually reach "+label)}
async function show(l,tag,nested=false){let point=await reach(l,tag,nested);await snap(tag);return point}
await f.chooseFile(fileFrom(originalDesktop(a),'work'));await wait(2800)
let fit0=p.getByText(/0\.0206/).first()
async function shortcut(name){if(a==='V02'){await trigger(R('link',name),'shortcut '+name);await wait(450)}}
await show(fit0,'fit-before')
await shortcut('標準品')
let xy=await show(f.field('s3'),'s3-before',true);await p.touchscreen.tap(...xy);await wait(130);record('focus',await f.active())
await p.keyboard.type("0.70",{delay:50});await wait(120);let actual=await f.active();record("typed-without-selection",actual);await snap("typed")
if(actual.value!=='0.70'){
if(actual.target!=='INPUT')throw Error("missed input")
await p.keyboard.press('End');for(let i=0;i<actual.value.length;i++)await p.keyboard.press('Backspace');await p.keyboard.type("0.70",{delay:50});record("cleared-and-retyped",await f.active());await snap("corrected")}
await p.keyboard.press("Enter");await wait(350);await snap('back-70')
async function state(tag,fit){
await wait(2600);await shortcut("未知樣本")
await show(R('row',/u03/),tag+'-predictions')
await shortcut("曲線")
await show(p.getByText(fit).first(),tag+'-fit')
}
async function change(target){
await shortcut("標準品");let c=R("checkbox",/s5/),xy=await show(c,target+"-s5",true)
await p.touchscreen.tap(...xy);await wait(330);record(target,{included:await c.isChecked()});await snap(target);if((await c.isChecked())!==(target==='allSix'))throw Error('tap missed '+target)
}
await state("back-70",/0\.02(?!\d)/)
await change("allSix");await state("allSix",/0\.025/)
await change("excludedS5");await state("excludedS5",/0\.02(?!\d)/)
await f.download('standards');await f.download('results')
}
browserRun(async b=>{for(const e of entries.filter(e=>!process.env.FILTER||process.env.FILTER.includes(e.alias))){
const pages=[];for(const sz of sizes.slice(1).filter(sz=>!process.env.ONLY||process.env.ONLY.includes(sz.join('x'))))pages.push(await openProduct(b,e,sz,(process.env.ROUND||'touch')+'/'+e.alias+'/'+sz.join('x')))
await Promise.all(pages.map(async x=>{try{await exercise(x);console.log(x.dir,'done')}catch(err){x.record('exception',err.message);await x.snap('error');console.log(x.dir,err.message.slice(0,200))}finally{await x.ctx.close()}}))}})
