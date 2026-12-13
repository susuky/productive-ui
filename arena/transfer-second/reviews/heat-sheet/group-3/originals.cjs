const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {ops,aria,button,block}=require('./visual.cjs');
async function originals(b,url,dir='extra'){
 for(const a of ['Q17','Q24']){
 let p=await open(b,url,a);try{
 const pre=dir+'/'+a+'-original';
 await ops(p,a).go(/^Transfer|^Export \/ Import/);
 let link=p.getByRole('link',{name:/Original entries/i}).first();
 let [dl]=await Promise.all([p.waitForEvent('download'),link.press('Enter')]);await dl.saveAs(pre+'.csv');
 txt(pre+'.csv.name',dl.suggestedFilename());
 }finally{await p.context().close()}
 }
}
module.exports={originals};
