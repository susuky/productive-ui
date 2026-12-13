module.exports=({p,one,btn,text,note,click,key,type,choose,snap,wait,keys,mobile})=>{
 const edit=id=>click('button[data-part="'+id+'"]'), apply=()=>click('#editForm button[type=submit]');
 const unit=u=>click('#rowUnit button[data-unit="'+u+'"]');
 const done=()=>click('dialog .dialogActions button[data-close]');
 const compare=async(label,saved=false)=>{
  await click('#compare');await snap(label+'-default');
  if(saved){await choose('#base','Original');await choose('#revision','Revised')}
  await snap(label);await done()
 };
 return {
   create:async()=>{await click('#files');await click('#create');await type('#assemblyName','Locating face');await type('#assemblyId','fit-53');await click('#assemblyForm button[type=submit]')},
   add:async(name,u,d,n,l,r,i)=>{await click('#add');await type('#in-name',name);await type('#in-id',i===1?'p':i===2?'n':'trial');if(u!=='mm')await unit(u);if(d<0)await click('[data-dir="-1"]');await type('#in-nominal',n);await type('#in-lower',l);await type('#in-upper',r);await snap('new-'+i);await apply()},
   gapUnit:u=>click('#displayUnit [data-unit="'+u+'"]'),
   reverse:async()=>{await edit('s-1');await click('[data-dir="-1"]');await apply()},
   undo:()=>click('#undo'),
   rank:async first=>{if(first)await click('#rank')},
   tighten:async()=>{await edit('br-2');await type('#in-lower','-0.005');await type('#in-upper','0.010');await apply()},
   switchUnit:async u=>{await edit('w-32');await unit(u);await snap('draft-'+u);await apply()},
   identify:async()=>{for(const id of ['br-2','w-31']){await edit(id);await snap('inspect-'+id);await click(btn('Cancel'))}},
   save:async n=>{await click('#save');await type('#versionName',n);await click('#saveVersion button[type=submit]')},
   nominal:async(n,label,cancel)=>{await edit('w-32');await type('#in-nominal',n);await snap(label,240);if(cancel)await click(btn('Cancel'));else await apply()},
   compare,
   remove:async n=>{await edit(n===6?'trial':'w-32');await click('#remove')},
   afterError:async()=>{if(await one('dialog[open]').count())await click(btn('Close'))},
   invalid:async()=>{await edit('cs-1');await type('#in-lower','0.040');await snap('invalid');await apply();await snap('invalid-submit');await type('#in-lower','-0.030');await apply()},
   exportOpen:()=>click('#export'),exportPick:k=>click('[data-format="'+k+'"]'),archive:true,
   receiverVersions:async label=>{await click('#compare');await snap(label+'-versions');if(label==='backup'){await choose('#base','Original');await choose('#revision','Revised');await snap(label+'-version-pair')}await click(btn('Close'))}
 }
}
