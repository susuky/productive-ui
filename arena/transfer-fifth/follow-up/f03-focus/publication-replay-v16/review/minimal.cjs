const {suite,screen,site,upstream,A}=require('./lib.cjs')
async function tiny(u,mode){
 const {act,open,pick,snap,key,draft,shot,save}=u;
 await open(A,'plate');await pick('plate');await snap('start');const isRx=mode==='max';const id=isRx?'rect_rx':'rect_height',v=isRx?'1000':'1.22px';
 await draft(id,v,mode==='type'?'type':'bulk');await snap('draft');
 if(mode==='down'||isRx)await key(isRx?'ArrowUp':'ArrowDown');else if(mode!=='tab')await act('#'+id+' #downButton');
 await snap('pressed');if(mode==='blur')await pick('fold');else await key('Tab');await snap('finish');await shot('finish');await snap('after frame');await save('export.svg');await snap('downloaded')
}
suite(async(b,s)=>{for(const mode of ['bulk','type','down','tab','blur','max','upstream']){
 const f=await screen(b,s,u=>tiny(u,mode),mode,mode==='upstream'?upstream:site);
 const art=f.find(z=>z.label==='download export.svg');if(art&&mode==='bulk')await screen(b,s,async u=>{await u.open(art.path,'plate');await u.snap('reopened');await u.pick('plate');await u.key('ArrowRight');await u.snap('continued');await u.save('again.svg')},mode+'again')
}})
