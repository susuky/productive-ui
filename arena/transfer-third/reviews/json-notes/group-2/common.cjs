const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url'), {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'), group=process.env.RESULTS?path.resolve(process.env.RESULTS):path.join(__dirname,'replay',new Date().toISOString().replace(/[.:]/g,'-'));
for(const folder of ['visual','trace','probe','downloads'])fs.mkdirSync(path.join(group,folder),{recursive:true});
const read=n=>JSON.parse(fs.readFileSync(path.resolve(root,n),'utf8'));
const entries=read('comparison.json').groups.find(g=>g.group===2).entries;
const dims=read('review.json').viewports;
const input=path.join(root,'judging-input.json');
const wait=(n=150)=>new Promise(r=>setTimeout(r,n));
const write=(n,d)=>fs.writeFileSync(path.join(group,n),typeof d==='string'?d:JSON.stringify(d,null,2)+'\n');
const run=async(work)=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM || path.join(require('node:os').homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'),headless:true,args:['--disable-gpu','--disable-background-networking','--disable-dev-shm-usage']});
try{await work(b)}finally{await b.close()}};
async function open(b,alias,[width,height]=dims[0]){
 const mobile=width<600;
 const ctx=await b.newContext({isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,viewport:{width,height},acceptDownloads:true,locale:'zh-TW',offline:true});
 const p=await ctx.newPage(); p.setDefaultTimeout(2500);
 await p.goto(pathToFileURL(path.join(root,entries.find(e=>e.alias===alias).entry)).href);
 await wait(250);
 return {p,ctx,alias,width,height,mobile,prefix:alias+'-'+width+'x'+height};
}
const screen=async(o,n)=>{await wait(140);await o.p.screenshot({path:path.join(group,n+'.png')})};
const snap=async(o)=>await o.p.locator('body').ariaSnapshot();
const log=async(o,name)=>{let data=await snap(o);write('probe/'+o.prefix+'-'+name+'.txt',data);console.log(o.prefix,name,data.substring(0,3800));};
module.exports={fs,path,root,group,read,entries,dims,input,wait,write,run,open,screen,snap,log};
