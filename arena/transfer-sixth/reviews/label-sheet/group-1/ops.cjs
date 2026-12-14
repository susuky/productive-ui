const {fs,path,save,dirfile,start}=require('./common.cjs');
async function enter(browser,app,sz,dir){
 let w=await start(browser,app,sz,dir),{p,m,log,vis,click,press,type,snap}=w;
 const menu=async()=>{if(!await p.locator('details[open]').count())await click('summary','Project')};
 const loadProject=async file=>{await menu();let [ch]=await Promise.all([p.waitForEvent('filechooser'),click('#import')]);log.events.push(['Import JSON',path.relative(__dirname,file)]);await ch.setFiles(file);await p.waitForTimeout(120)};
 const get=async(name,key='#export')=>{if(key==='#export'||(m&&w.root.current==='Y01'))await menu();let [d]=await Promise.all([p.waitForEvent('download'),click(key)]);let file=path.join(dir,name);await d.saveAs(file);log.events.push(['download',d.suggestedFilename(),file]);return file};
 const choose=async (rx)=>{if(m&&['Y05','Y10'].includes(app))await click('#choose,#browse');let l=vis('button').filter({hasText:rx});await click(l.first(),'sticker '+String(rx))};
 const page=async(name)=>click(p.getByRole('button',{name,exact:true}),'page '+name);
 const change=async(name,value,end='Tab')=>type('input[name='+name+']',value,end);
 const layout=async(name)=>{let frame=await p.evaluate(()=>{
   let box=n=>{let b=n.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(x=>Math.round(x*10)/10)};
   return {paper:box(document.querySelector('#paper')),fields:[...document.querySelectorAll('input[name]')].filter(n=>n.getBoundingClientRect().width).map(n=>[n.name,n.value,box(n),getComputedStyle(n).fontSize]),body:document.body.innerText}
 });log.events.push(['layout',name,frame]);await snap(name);return frame};
 return Object.assign(w,{menu,loadProject,get,choose,page,change,layout})
}
module.exports={enter};
