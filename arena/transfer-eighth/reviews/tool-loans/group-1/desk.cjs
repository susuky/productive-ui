const {main,probe,sample,dims,write,fs,path,vp,ctrls,txt}=require('./bench.cjs')
class Desk{
 constructor(env,a,wh,dir){this.env=env;this.a=a;this.wh=wh;this.mobile=wh[0]<500;this.dir=dir;this.actions=[];this.file="";this.files=[];fs.mkdirSync(dir,{recursive:true})}
 async start(a=this.a){if(this.p)await this.close();this.p=await this.env.fresh(a,this.wh);this.actions.push('Fresh context /index.html '+a);this.p.on('dialog',async d=>{this.actions.push('Accept '+d.message());await d.accept()});return this}
 async close(){if(this.p){await this.p.context().close();this.p=null}}
 l(s){return typeof s==='string'?this.p.locator(s):s} 
 btn(name){return this.p.getByRole('button',{name,exact:typeof name==='string'})}
 t(s){return this.p.getByText(s,{exact:typeof s==='string'})}
 async wait(ms=100){await this.p.waitForTimeout(ms)}
 async click(s,label){let x=this.l(s);this.actions.push((this.mobile?'tap ':'click ')+(label||String(s)));await x[this.mobile?'tap':'click']();await this.wait(70)}
 async key(k){this.actions.push('key '+k);await this.p.keyboard.press(k);await this.wait(55)}
 async fill(s,v){await this.click(s);this.actions.push('type '+v);await this.l(s).fill(v);await this.wait(100)}
 async date(s,v){let x=this.l(s),d=await x.inputValue();if(d!==v){this.actions.push('native date '+s+' '+v);await x.fill(v)}else this.actions.push('Use shown '+s+' '+d)}
 async choose(s,f){let [c]=await Promise.all([this.p.waitForEvent('filechooser'),this.click(s)]);this.actions.push('Open '+path.basename(f));await c.setFiles(f);await this.wait(290)}
 async save(s,name){let [d]=await Promise.all([this.p.waitForEvent('download'),this.click(s)]);this.file=path.join(this.dir,name||d.suggestedFilename());this.files.push({name:d.suggestedFilename(),saved:this.file});await d.saveAs(this.file);this.actions.push('Save '+d.suggestedFilename()+' as '+this.file);return this.file}
 async shot(f){await this.p.screenshot({path:path.join(this.dir,f)})}
 async snap(){return {text:await txt(this.p),buttons:await ctrls(this.p),viewport:await vp(this.p)}}
 async debug(){console.log((await txt(this.p)).slice(0,350),(await txt(this.p)).slice(-400),(await ctrls(this.p)).slice(0,30).join(' | '))}
}
const impl={
Y04:{
 async imp(f){await this.click('#filesButton');await this.choose('#importWork',f)},
 async newLoan(){await this.click('#newLoan')},
 async member(id){await this.click(this.btn(new RegExp(id)).first())},
 async tool(id){await this.click(this.btn(new RegExp(id)).first())},
 async details(due,note){if(this.mobile)await this.click('#review');await this.date('#due',due);await this.fill('#note',note)},
 async commit(){await this.click('#submitLoan')},
 async ret(id){await this.click(this.btn(new RegExp('Return.*'+id)))},
 async search(q){await this.fill('#search',q)},
 async exp(name='desk.json'){await this.click('#filesButton');return await this.save(name.endsWith('csv')?'#exportRows':'#exportWork',name)}
}
}
function desk(env,a,wh,dir){return Object.assign(new Desk(env,a,wh,dir),impl[a])}
module.exports={desk,Desk,impl}
impl.Y32={...impl.Y04,async details(due,note){if(this.mobile)await this.click('#showBasket');await this.date('#due',due);await this.fill('#note',note)}}
impl.Y31={...impl.Y04,async details(due,note){await this.click('#review');await this.date('#due',due);await this.fill('#note',note)}}
impl.Y30={...impl.Y04}
impl.Y31.tool=async function(id){await this.click(this.btn(new RegExp('^Add '+id+' ')))}
