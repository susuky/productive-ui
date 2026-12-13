const {fs,boot,sizes,snap,aliases,wait,design,dump}=require('./common.cjs');
const dir=process.argv[2]||'first';
fs.mkdirSync(dir,{recursive:true});
async function edit(x){
 const {p,alias,id,ctx,photo,role,act,mobile}=x;
 const file=dir+'/'+id;
 try{
 const graph=await snap(p);
 if(!graph.includes('review_design')||!graph.includes('review_access')||!graph.includes('revise'))throw Error('Initial graph not rendered');
 await photo(file+'-initial');
 if(alias==='Q12')await act(role('button','Review review_design'));
 else await act(role('button',/^Review[ ·,]+(Design[ ·,]+)?review_design$/).first());
 await wait(330);
 let a=await snap(p);
 if(!a.includes('textbox "')||!a.includes('Print queue')||!a.includes('Draft')||!a.includes('review_design'))throw Error('Selection unavailable');
 fs.writeFileSync(file+'-inspect.txt',a);
 const note=role('textbox',/note/i);
 if(mobile)await note.tap();else await note.focus();
 await p.keyboard.insertText(design);await wait(1250);
 await photo(file+'-edited');
 if(!(await snap(p)).includes('Keep the print proof with the draft.'))throw Error('Note text not seen in rendered textbox');
 console.log('EDITED',id);
 return true
 }catch(e){console.log('ERROR',id,String(e).slice(0,650));await photo(file+'-error');return false}
}
module.exports={edit};
if(require.main===module)boot(async open=>{
 const desk=[];
 for(let alias of aliases){
  for(let s of sizes){
   let x=await open(alias,s);
   await edit(x);
   if(x.mobile)await x.ctx.close();else desk.push(x)
  }
 }
 fs.writeFileSync(dir+'/captured.txt',new Date().toISOString());
 console.log('Captured, awaiting visual-first.json and work.cjs');
 for(let i=0;i<800;i++){
  if(fs.existsSync('../visual-first.json')&&fs.existsSync('work.cjs')){
    const work=require('./work.cjs');
    for(let x of desk)await work(x,open,dir);
    return;
  }
  await wait(800)
 }
})
