const {ROOT,OUT,entries,viewports,input,save,file,snap,pause,visible,run}=require('./shared.cjs')
const {piece}=require('./practice.cjs')
const {original,changed,core,placed,boards,open,form,createSession,eq}=require('./cases.cjs')
const overlapFile=changed(original,'P01',{shelfId:'S2',x:30,y:30})
async function cross(s,v){const {scenario,photo,grab}=s,tag='cross-'+v.join('x')
await scenario(tag,async(p,d)=>{
const target=piece(p,'P01'),t=await target.boundingBox(),b=boards(p).nth(1),client=await p.context().newCDPSession(p)
const finger=async(type,x=0,y=0)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:['touchEnd','touchCancel'].includes(type)?[]:[{x,y,id:1,radiusX:4,radiusY:4,force:0.8}]})
const origin=[t.x+t.width/2,t.y+t.height/2],H=v[1]
const goal=async()=>{const r=await b.boundingBox();return [r.x+r.width*80/420,r.y+r.height*250/360]}
d.origin=origin;d.initial=await goal();d.startScroll=await p.evaluate(()=>scrollY)
await finger('touchStart',...origin);await pause(p,85)
const lower=H-15,reach=d.initial[1]<H-94?d.initial[1]:lower
for(let i=1;i<=20;i++)await finger('touchMove',origin[0]+(d.initial[0]-origin[0])*i/20,origin[1]+(reach-origin[1])*i/20)
for(let i=0;i<32&&(await goal())[1]>H-112;i++)await pause(p,45)
d.endScroll=await p.evaluate(()=>scrollY);d.target=await goal()
if(d.target[1]>0&&d.target[1]<H-94){d.canReach=true;await finger('touchMove',d.target[0],d.target[1]);await pause(p,50);d.actual=await goal();await finger('touchMove',...d.actual);await photo(p,tag+'-before-release');await finger('touchEnd')}
else{d.canReach=false;await photo(p,tag+'-unreachable');await finger('touchCancel')}
await pause(p,220);await photo(p,tag+'-result');d.final=await target.getAttribute('aria-label');const raw=await grab(p,tag,d.canReach?placed:original);d.piece=raw.pieces.find(x=>x.id==='P01');await client.detach()},v)}
async function invalidFile(s){const {scenario,photo,grab}=s
await scenario('invalidFile',async(p,d)=>{await form(p,'P01','S2',20,190);const before=await grab(p,'import-before',placed);await open(p,file('inputs/overlapping-import.json'));d.message=await visible(p);await photo(p,'import-overlap')
const after=await grab(p,'import-overlap',placed);d.preserved=eq(before,after);d.acceptedOverlap=eq(core(after),overlapFile)
await p.reload();await pause(p);await grab(p,'import-reopened',placed);d.undoDisabled=await p.locator('#undo').isDisabled()})}
run(async(fresh,url)=>{save('inputs/overlapping-import.json',overlapFile)
for(const {alias} of entries){const s=createSession(alias,fresh,url)
await Promise.all([cross(s,viewports[3]),cross(s,viewports[4]),invalidFile(s)])
save(s.prefix+'supplement.json',s.record);console.log(alias,s.errors,JSON.stringify(Object.entries(s.record.flow).map(([k,v])=>[k,v.canReach,v.startScroll,v.endScroll,v.target,v.final,v.preserved,v.acceptedOverlap,v.undoDisabled])),JSON.stringify(Object.keys(s.record.downloads).filter(k=>!s.record.downloads[k].matches)))}}).catch(e=>{console.error(e);process.exitCode=1})
