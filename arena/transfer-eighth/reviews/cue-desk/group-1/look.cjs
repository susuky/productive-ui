const {out,fixture,main,vps}=require('./common.cjs');
const [a,i,...cmd]=process.argv.slice(2);
main(async session=>{const s=await session(a,vps[+i],out+'/inspection');with(s){try{if(cmd.length)await eval('(async()=>{'+cmd.join(' ')+'})()')}catch(e){console.log(e.message)}let ar=await aria();console.log(ar.length<3700?ar:ar.slice(0,1600)+'...'+ar.slice(-1850));await close()}});
