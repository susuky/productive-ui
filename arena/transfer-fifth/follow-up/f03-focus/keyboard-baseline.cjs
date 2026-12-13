const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'output/keyboard-baseline');
const {launch,editor,snapshot}=require(path.join(root,'private/svg/editor.cjs'));fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await launch(),rows=[];try{for(const [name,site] of [['first',path.resolve('arena/transfer-fifth/firsts/f03/site')],['corrected',path.join(__dirname,'app/dist/editor')]]){
 const errors=[],e=await editor(browser,site,[1440,900],errors),p=e.page,events=[];let phase='open';
 p.on('pageerror',err=>events.push({phase,type:'pageerror',message:err.message,stack:err.stack}));
 const record=async label=>{await e.settle();events.push({label,focus:await p.evaluate(()=>({id:document.activeElement.id,tag:document.activeElement.tagName})),state:await snapshot(p)});};
 const reach=async id=>{for(let n=0;n<120;n++){const focus=await p.evaluate(()=>({id:document.activeElement.id,tag:document.activeElement.tagName}));events.push({phase,tab:n,focus});if(focus.id===id)return;await p.keyboard.press('Tab');}throw Error('Not reached '+id);};
 const r={name,events,errors};rows.push(r);
 try{await e.open(path.join(root,'private/svg/fixtures/tags.svg'),'tag');await e.shape('seal');await p.keyboard.press('ArrowRight');await record('seal-moved');
 phase='tab-to-undo';await reach('tool_undo');phase='keyboard-undo';await p.keyboard.press('Enter');await record('keyboard-undo');
 phase='tab-to-redo';await reach('tool_redo');phase='keyboard-redo';await p.keyboard.press('Space');await record('keyboard-redo');
 phase='save-as';await e.save(path.join(out,name+'.svg'));await record('saved');await p.screenshot({path:path.join(out,name+'.png')});
 }catch(err){r.failure=err.stack;}await p.context().close();console.log(JSON.stringify({name,failure:r.failure||null,errors,events:events.filter(x=>x.type==='pageerror')}));
 }}finally{await browser.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({observedAt:new Date().toISOString(),rows},null,2));}})().catch(e=>{console.error(e);process.exitCode=1;});
