const {path,root}=require('./desk.cjs');
const original=path.join(root,'original/show.json'),trigger='Door closes — after 2 beats',action='Side light to 47%';
const tx=(s,name)=>s.p.getByRole('textbox',{name,exact:typeof name==='string'});
async function fields(s,data){
 for(const [key,val] of Object.entries(data))await s.input(tx(s,new RegExp(key,'i')),val,key)
}
const Y27={
 async load(s,file){await s.click('File');await s.file('Open show (JSON)',file)},
 async sheet(s){if(s.mobile&&await s.b('Cue sheet').isVisible())await s.click('Cue sheet')},
 async desk(s){if(s.mobile&&await s.b('Calling').isVisible())await s.click('Calling')},
 async go(s){await this.desk(s);await s.click('GO')},
 async undo(s){await this.desk(s);await s.click(/^Undo\b/)},
 async edit(s,label,data,position){
  await this.sheet(s);await s.click('Edit and move '+label);
  await fields(s,data);
  if(position)await s.input(s.p.getByRole('spinbutton'),String(position),'Move to position');
  await s.click('Save changes')
 },
 async pick(s,label){await this.sheet(s);await s.click('Set next '+label);await this.desk(s)},
 async download(s,name){await s.click('File');return s.save(name.endsWith('.csv')?'Export cue sheet (CSV)':'Download show (JSON)',name)}
};
module.exports={original,trigger,action,Y27,fields};

async function moveWithArrows(s,at,position){
 for(let i=0;i<Math.abs(at-position);i++)await s.click(at>position?'Move up':'Move down')
}
const Y36={
 ...Y27,
 async load(s,file){await s.click('File');await s.file('Open show JSON',file);await s.click('Replace current show');await s.wait(150)},
 async desk(s){if(s.mobile&&await s.b('Call').isVisible())await s.click('Call')},
 async edit(s,label,data,position){
  await this.sheet(s);await s.click(s.p.getByRole('region',{name:'Cue sheet'}).getByRole('button',{name:'Edit '+label,exact:true}),'Edit '+label);
  await fields(s,data);
  if(position)await moveWithArrows(s,await s.p.getByRole('combobox',{name:'Move to position'}).evaluate(e=>e.selectedIndex+1),position);
  await s.click('Save changes')
 },
 async download(s,name){await s.click('File');const file=await s.save(name.endsWith('.csv')?'Export cue sheet CSV':'Download show JSON',name);if(await s.b('Close files').isVisible())await s.click('Close files');return file}
};
module.exports.Y36=Y36;

const Y24={
 ...Y36,
 async load(s,file){await s.click('Show files');await s.file('Open show JSON',file)},
 async sheet(s){if(s.mobile&&await s.b('Sheet').isVisible())await s.click('Sheet')},
 async go(s){await this.desk(s);await s.click(/^GO\b/)},
 async edit(s,label,data,position){
  await this.sheet(s);
  if(Object.keys(data).length){await s.click('Edit '+label);await fields(s,data);await s.click('Save')}
  if(position){
   await s.click('Move '+label);
   const at=await s.p.getByRole('combobox',{name:'Position in full sheet'}).evaluate(e=>e.selectedIndex+1);
   for(let i=0;i<Math.abs(at-position);i++)await s.click(at>position?'One position earlier':'One position later');
   await s.click('Move cue')
  }
 },
 async pick(s,label){await this.sheet(s);await s.click('Set next to '+label);await this.desk(s)},
 async download(s,name){if(!s.mobile&&name.endsWith('.json'))return s.save('Download show',name);await s.click('Show files');const file=await s.save(name.endsWith('.csv')?'Export cue sheet CSV':'Download show JSON',name);if(await s.b('Close files').isVisible())await s.click('Close files');return file}
};
module.exports.Y24=Y24;

const matchLabel=(prefix,label)=>new RegExp('^'+prefix+' '+label.replace('.','\\.')+', C-');
const Y21={
 ...Y36,
 async load(s,file){await s.click('Files');await s.file(/^Open show JSON/,file)},
 async desk(s){if(s.mobile&&await s.b('Calling desk').isVisible())await s.click('Calling desk')},
 async edit(s,label,data,position){
  await this.sheet(s);await s.click(matchLabel('Edit',label));await fields(s,data);
  if(position)await moveWithArrows(s,await s.p.getByRole('combobox',{name:'Move to position'}).evaluate(e=>e.selectedIndex+1),position);
  await s.click('Save changes')
 },
 async pick(s,label){await this.sheet(s);await s.click(matchLabel('Set next',label));await this.desk(s)},
 async download(s,name){await s.click('Files');const file=await s.save(name.endsWith('.csv')?/^Export cue sheet CSV/:/^Download show JSON/,name);if(await s.b('Close files').isVisible())await s.click('Close files');return file}
};
module.exports.Y21=Y21;

