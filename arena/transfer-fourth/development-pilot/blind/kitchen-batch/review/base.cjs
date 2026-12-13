const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const {pathToFileURL}=require('url')
const inputs=['chicken-rice','egg-rice','tofu-soup','mushroom-omelet'].map(x=>'input/samples/'+x+'.json').concat('lime-egg.json').map(x=>path.resolve(x));
const viewports=require('../state.json').viewports;
async function init(browser,alias,width,height,group=''){
  const touch=width<=400;
  const out=path.resolve('review',group,alias+'-'+width+'x'+height);
  fs.mkdirSync(out,{recursive:true});
  const context=await browser.newContext({offline:true,viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'zh-TW',acceptDownloads:true});
  const page=await context.newPage();
  page.setDefaultTimeout(2500)
  const trace=[];
  const write=(name,content)=>fs.writeFileSync(out+'/'+name,typeof content==='string'?content:JSON.stringify(content,null,2)+'\n');
  const note=(name,data)=>{trace.push({name,data});write('trace.json',trace)};
  const shot=async name=>{await page.waitForTimeout(200);await page.screenshot({path:out+'/'+name+'.png'});write(name+'.txt',await page.locator('body').ariaSnapshot())};
  const hit=async loc=>touch?loc.tap():loc.click();
  const send=async(loc,files)=>{const [picker]=await Promise.all([page.waitForEvent('filechooser'),hit(loc)]);await picker.setFiles(files);await page.waitForTimeout(200)};
  const button=(name,loc=page)=>loc.getByRole('button',{name,exact:true});
  const show=async()=>console.log(await page.locator('body').ariaSnapshot());
  const get=async(loc,name)=>{const [dl]=await Promise.all([page.waitForEvent('download'),hit(loc)]);await dl.saveAs(out+'/'+name);note('download',{name,suggested:dl.suggestedFilename()});return out+'/'+name};
  page.on('pageerror',e=>note('pageerror',e.message))
  page.on('dialog',async d=>{note('dialog',d.message());await d.accept()})
  await page.goto(pathToFileURL(path.resolve(alias+'/index.html')).href);
  return {alias,width,height,touch,out,context,page,write,note,shot,hit,send,button,show,get}
}
async function run(fn){const browser=await chromium.launch({headless:true,args:['--disable-gpu']});try{await fn(browser)}finally{await browser.close()}}
module.exports={inputs,viewports,init,run}
