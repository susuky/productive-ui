const {run}=require('./kit.cjs')
run("probe",{
async eyes(t){const {goto,snap,shot,key,field,by,act,q,edit,hit,type,save,menu,settle,history}=t
 await goto();await by('reef');await field('elem_id','dusk','Enter');await snap('id1');await field('elem_id','blue','Tab');await snap('id2');await shot('field');await history('屬性')
 await edit('drift');await snap('兩次');await hit('drift',4,.7);await snap('一次');await key('End');await type('d');await snap('輸入');await shot('input');await save('input','save',()=>key('Control+z'));await snap('儲存立即復原');await key('Control+y');await type('w');await snap('續編')
 await menu('#tool_save');console.log(t.w,await t.p.evaluate(()=>[...document.querySelectorAll('[id*=pref],[id*=unit],[id*=layer],[id*=group],[id*=cursor],[id*=select]')].map(n=>n.id).join(' ')))
 await shot('menu')
}})
