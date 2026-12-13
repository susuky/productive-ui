module.exports=({p,one,btn,text,note,click,key,type,choose,snap,wait,keys,mobile})=>{
 const row=i=>'.row[data-index="'+(i-1)+'"] ',field=(i,k)=>row(i)+'input[name="'+k+'"]',inp=k=>'dialog input[name="'+k+'"]',submit=()=>click('dialog [type=submit]');
 const close=()=>keys?key('Escape'):click('#close');
 const undo=async()=>{if(keys&&!await one('input:focus,select:focus').count())await key('Control+z');else await click(await one('#quickUndo').isVisible()?'#quickUndo':'#undo')};
 return {
   create:async()=>{await click('#projects');await click('#newProject');await type(inp('name'),'Locating face');await type(inp('id'),'fit-53');await submit()},
   add:async(name,u,d,n,l,r,i)=>{await click('#add');await type(inp('name'),name);await type(inp('id'),i===1?'p':i===2?'n':'trial');if(u!=='mm')await choose('dialog select[name=unit]',u);if(d<0)await choose('dialog select[name=direction]','-1');await type(inp('nominal'),n);await type(inp('lower'),l);await type(inp('upper'),r);await snap('new-'+i);await submit()},
   gapUnit:u=>click('[data-unit="'+u+'"]'),
   reverse:()=>click(row(5)+'[data-action=minus]'),
   undo,
   tighten:async()=>{await type(field(2,'lower'),'-0.005');await type(field(2,'upper'),'0.010');await key('Tab')},
   switchUnit:u=>choose(row(4)+'select',u),
   identify:async()=>{for(const [i,id] of [[2,'br-2'],[3,'w-31']]){await click(row(i)+'[data-action=edit]');await snap('inspect-'+id);await close()}},
   save:async n=>{if(n==='Original'){await click('#compare');await snap('automatic-original');await close();return}await click('#save');await type(inp('name'),n);await submit()},
   nominal:async(n,label,cancel)=>{await type(field(4,'nominal'),n);await snap(label,270);if(!mobile)await key('Tab');if(cancel)await undo()},
   compare:async(label,saved=false)=>{await click('#compare');await snap(label+'-default');if(saved){await choose('#a','0 · Original');await choose('#b','1 · Revised')}await snap(label);await close()},
   remove:async n=>{await click(row(n)+'[data-action=more]');await click('#removePart')},
   afterError:async()=>{if(await one('dialog[open]').count())await close()},
   invalid:async()=>{await type(field(1,'lower'),'0.040');await snap('invalid');await click('#save');await snap('invalid-submit');await type(field(1,'lower'),'-0.030');await key('Tab')},
   exportOpen:()=>click('#export'),exportPick:k=>click('#'+k),
   receiverVersions:async label=>{await click('#compare');await snap(label+'-versions');await close()}
 }
}
