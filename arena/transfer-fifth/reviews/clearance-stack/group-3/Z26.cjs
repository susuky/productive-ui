module.exports=({p,one,btn,text,note,click,key,type,choose,snap,wait,keys,mobile})=>{
 const act=k=>click('[data-act="'+k+'"]'),row=i=>'.row[data-row="'+(i-1)+'"] ',field=(i,k)=>row(i)+'[data-key="'+k+'"]',inp=k=>'dialog input[name="'+k+'"]',submit=()=>click('dialog [type=submit]');
 const close=()=>keys?key('Escape'):click('dialog button[aria-label=Close]');
 const top=async()=>{if(mobile&&await one('#floating').isVisible()){await click('#floating');await wait(270)}};
 const undo=async()=>{if(keys)await key('Control+z');else {await top();await click('.undo [data-act=undo]')}};
 return {
   create:async()=>{await act('new');await type(inp('name'),'Locating face');await type(inp('id'),'fit-53');await submit()},
   add:async(name,u,d,n,l,r,i)=>{await act('add');await type(field(i,'name'),name);await type(field(i,'id'),i===1?'p':i===2?'n':'trial');if(u!=='mm')await choose(field(i,'unit'),u);if(d<0)await click(row(i)+'[data-dir="-1"]');await type(field(i,'nominal'),n);await type(field(i,'lower'),l);await type(field(i,'upper'),r);await key('Tab');await snap('new-'+i)},
   gapUnit:u=>click('[data-unit="'+u+'"]'),
   reverse:()=>click(row(5)+'[data-dir="-1"]'),
   undo,
   tighten:async()=>{await type(field(2,'lower'),'-0.005');await type(field(2,'upper'),'0.010');await key('Tab')},
   switchUnit:u=>choose(field(4,'unit'),u),
   identify:async()=>{for(const [i,id] of [[2,'br-2'],[3,'w-31']]){await click(row(i)+'[data-act=more]');await snap('inspect-'+id);await close()}},
   save:async n=>{if(keys)await key('Control+s');else {await top();await act('save')}await type(inp('name'),n);await submit()},
   nominal:async(n,label,cancel)=>{await type(field(4,'nominal'),n);await snap(label,270);if(!mobile)await key('Tab');if(cancel)await undo()},
   compare:async(label,saved=false)=>{await top();await act('compare');await snap(label+'-default');if(saved){await choose('#ref','Original');await choose('#against','Revised')}await snap(label);await close()},
   remove:async n=>{await click(row(n)+'[data-act=more]');await act('remove')},
   afterError:async()=>{if(await one('dialog[open]').count())await close()},
   invalid:async()=>{await type(field(1,'lower'),'0.040');await snap('invalid');note('save disabled',await one('[data-act=save]').isDisabled());await key('Control+s');await snap('invalid-submit');await type(field(1,'lower'),'-0.030');await key('Tab')},
   exportOpen:()=>act('export'),exportPick:k=>act(k),archive:true,
   receiverVersions:async label=>{await act('compare');await snap(label+'-versions');if(label==='backup'){await choose('#ref','Original');await choose('#against','Revised');await snap(label+'-version-pair')}await close()}
 }
}
