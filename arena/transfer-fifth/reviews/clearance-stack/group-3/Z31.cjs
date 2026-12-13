module.exports=({p,one,btn,text,note,click,key,type,choose,snap,wait,keys,mobile})=>{
 const act=k=>click('[data-act="'+k+'"]'),row=i=>'.row[data-index="'+(i-1)+'"] ',field=(i,k)=>row(i)+'[data-field="'+k+'"]',inp=k=>'dialog input[name="'+k+'"]',submit=()=>click('dialog [type=submit]');
 const close=()=>keys?key('Escape'):act('close');
 const undo=async()=>{if(keys)await key('Control+z');else await click(await one('#compact [data-act=undo]').isVisible()?'#compact [data-act=undo]':'.history [data-act=undo]')};
 return {
   create:async()=>{await act('new');await type(inp('name'),'Locating face');await type(inp('id'),'fit-53');await submit()},
   add:async(name,u,d,n,l,r,i)=>{await act('add');await type(inp('name'),name);await type(inp('id'),i===1?'p':i===2?'n':'trial');if(u!=='mm')await choose('dialog select[name=unit]',u);if(d<0)await choose('dialog select[name=direction]','-1');await type(inp('nominal'),n);await type(inp('lower'),l);await type(inp('upper'),r);await snap('new-'+i);await submit()},
   gapUnit:u=>click('[data-unit="'+u+'"]'),
   reverse:()=>click(row(5)+'[data-sign="-1"]'),
   undo,
   tighten:async()=>{await type(field(2,'lower'),'-0.005');await type(field(2,'upper'),'0.010');await key('Tab')},
   switchUnit:u=>choose(row(4)+'select',u),
   identify:async()=>{for(const [i,id] of [[2,'br-2'],[3,'w-31']]){await click(row(i)+'[data-act=edit]');await snap('inspect-'+id);await close()}},
   save:async n=>{if(keys)await key('Control+s');else await act('save');await type(inp('name'),n);await submit()},
   nominal:async(n,label,cancel)=>{await type(field(4,'nominal'),n);await snap(label,270);if(cancel){if(mobile)await undo();else await key('Escape')}else if(!mobile)await key('Tab')},
   compare:async(label,saved=false)=>{await act('compare');await snap(label+'-default');if(saved){await choose('#reference','Original');await choose('#candidate','Revised')}await snap(label);await close()},
   remove:async n=>{await click(row(n)+'[data-act=more]');await act('remove')},
   afterError:async()=>{if(await one('dialog[open]').count())await close()},
   invalid:async()=>{await type(field(1,'lower'),'0.040');await snap('invalid');await act('save');await snap('invalid-submit');await type(field(1,'lower'),'-0.030');await key('Tab')},
   exportOpen:()=>act('export'),exportPick:k=>act(k),
   receiverVersions:async label=>{await act('compare');await snap(label+'-versions');await close()}
 }
}
