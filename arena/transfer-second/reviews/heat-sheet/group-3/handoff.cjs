const {open,snap,aliases,sizes,txt,json,read,orig,stable,fs,wait,path}=require('./base.cjs');
const {ops,aria,button,block}=require('./visual.cjs');
const {execFileSync}=require("node:child_process");
const {chromium}=require('playwright');
const another=()=>chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-gpu','--no-sandbox']});
const transfer=/^Transfer|^Export \/ Import|^Export meet$/i, expJSON=/^Meet file|^Export meet \(/i, expCSV=/^Spreadsheet|^Export .*CSV/i;
async function menu(p,a,item){
 if(!await button(p,item).first().isVisible()){await ops(p,a).go(transfer);await stable(p)}
}
async function download(p,a,kind,prefix){
 let target=kind==='json'?expJSON:expCSV;
 await menu(p,a,target);
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:4000}),ops(p,a).go(target)]);
 let path=prefix+'.'+kind;await dl.saveAs(path);txt(path+'.name',dl.suggestedFilename());await stable(p);
}
async function dismiss(p){await p.keyboard.press('Escape');await stable(p);if(await button(p,/^Close$/).first().isVisible())await button(p,/^Close$/).first().press('Enter')}
async function choose(p,a,f){
 const {go}=ops(p,a);
 await menu(p,a,/^Import meet/i);
 let [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:3500}),go(/^Import meet/i)]);
 await fc.setFiles(path.resolve(f));await stable(p);
}
async function print(p,a,prefix){
 await dismiss(p);await ops(p,a).go(/^Print/);await stable(p);
 await p.pdf({path:prefix+'.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
 execFileSync('pdftotext',['-layout',prefix+'.pdf',prefix+'.pdf.txt']);
 execFileSync('pdftoppm',['-scale-to','1000','-png',prefix+'.pdf',prefix+'-page']);
}
async function dohandoff(pages,url,dir='work'){
 let c=await another(),foreign={};
 for(const a of aliases){let p=pages[a],pre=dir+'/'+a;try{
 await download(p,a,'json',pre);await download(p,a,'csv',pre);
 await print(p,a,pre);
 let q=foreign[a]=await open(c,url,a);await choose(q,a,pre+'.json');await snap(q,pre+'-choose');
 console.log(a,'import',block(await aria(q)).split('\n').slice(-10).join('\n'))
 }catch(e){console.log(a,e.message,block(await aria(foreign[a]||p)));txt(pre+'-handoff-error.log',e.stack)}}
 return {c,foreign}
}
module.exports={another,menu,download,dismiss,choose,print,dohandoff,transfer};