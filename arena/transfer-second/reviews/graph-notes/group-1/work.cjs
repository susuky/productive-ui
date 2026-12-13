const {fs,path,aliases,sizes,dot,design,access,wait,snap,dump}=require('./common.cjs');
const {ui}=require('./interactions.cjs');
module.exports=async function work(x,open,dir){
 const {alias,ctx}=x,folder=dir+'/work/'+alias;
 fs.mkdirSync(folder,{recursive:true});let now=x,rec=[];
 const take=async step=>{await now.photo(folder+'/'+step);rec.push({step,ui:await ui(now).summary()});dump(folder+'/work.json',rec)};
 try{
 const u=ui(x);
 await take('01-start');
 await u.choose('review_access');await u.write(access);await take('02-access');
 await u.choose('review_design');await u.write(design+' draft');await take('03-edit');
 await u.write(design);await take('04-corrected');
 await u.editDOT(dot.replace('review_design [label="Review"]','review_design [label="Copy review"]'));await take('05-renamed');
 await u.choose('review_access');await u.zoom();await u.zoom();await take('06-position');
 const f=await u.save(folder,'07');console.log('SAVED',f);
 await x.p.close();now=await open(alias,sizes[0],ctx);await take('08-reopened');
 const r=ui(now);await r.choose('review_design');await take('09-design');await r.choose('review_access');await take('10-access');
 await ctx.close();now=await open(alias,sizes[3]);const t=ui(now);
 await t.receive(f);await take('11-imported');
 if(await t.note().count()){await t.write(access+' ✓');await take('12-edited');await t.write(access);await take('13-restored')}
 await t.choose('review_design');await take('14-received-design');
 await t.save(folder,'15-return');await take('16-returned');
 console.log('COMPLETED',alias)
 }catch(e){console.log('ERROR',alias,String(e).slice(0,550));fs.writeFileSync(folder+'/error.txt',String(e.stack));if(!now.p.isClosed())await take('error')}
 finally{await now.ctx.close()}
}
