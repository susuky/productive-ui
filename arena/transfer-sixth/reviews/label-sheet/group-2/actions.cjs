const {fs,p,root,aliases,sizes,launch,origin,write,ctx,view,controls}=require('./runner.cjs');
const sleep=n=>new Promise(r=>setTimeout(r,n));
async function make(b,alias,w,h,folder,source=alias){
 fs.mkdirSync(folder,{recursive:true});
 const errors=[],events=[],context=await ctx(b,w,h,source,errors),page=await context.newPage(),mobile=w<500;
 const log=(action,data={})=>{events.push({t:new Date().toISOString(),action,...data});write(p.join(folder,'events.json'),{alias,w,h,events,errors})};
 page.on('dialog',async d=>{log('dialog',{message:d.message()});await d.accept()});
 const loc=q=>typeof q==='string'?page.locator(q):q;
 async function click(q){const l=loc(q);log(mobile?'tap':'click',{target:String(l)});await l[mobile?'tap':'click']()}
 async function snap(name){await sleep(65);const file=name+'.png';await page.screenshot({path:p.join(folder,file)});log(name,{file,viewport:await view(page),sheet:await page.locator('#paper').boundingBox(),controls:await controls(page),visible:await page.locator('body').innerText()})}
 async function load(file){await click('summary:visible');const [chooser]=await Promise.all([page.waitForEvent('filechooser'),click('#import')]);log('choose',{file:p.relative(folder,file)});await chooser.setFiles(file);await sleep(110)}
 const fields=n=>page.locator('input[name="'+n+'"]:visible');
 async function value(n,v,pending=false){const target=fields(n);await click(target);log('fill',{n,v,pending});await target.fill(''+v);if(!pending)await tab()}
 async function tab(){log('Tab');await page.keyboard.press('Tab')}
 const go=n=>click(page.getByText(n,{exact:true}).filter({visible:true}).first());
 async function pick(n){if(mobile)await click({Y29:'#show-list',Y23:'#selected',Y12:'#openList',Y03:'#picker'}[alias]);const target=page.locator('button:visible').filter({hasText:n}).first();await click(target);await sleep(80)}
 async function dl(kind,file){if(kind==='export'||(alias==='Y12'&&mobile))await click('summary:visible');const [d]=await Promise.all([page.waitForEvent('download'),click('#'+kind)]);const path=p.join(folder,file);await d.saveAs(path);log('download',{file,suggested:d.suggestedFilename()});return path}
 async function failure(err){log('error',{message:err.stack});await snap('blocked').catch(()=>{})}
 async function open(){await page.goto(origin);await sleep(80);log('open',{viewport:await view(page)})}
 return {context,page,events,errors,log,click,snap,load,go,fields,value,tab,pick,dl,failure,open,close:()=>context.close()}
}
module.exports={make,sleep}
