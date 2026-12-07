() => {
 window.nativeEvidence=[]; const sync=()=>{const node=document.querySelector('.sync-indicator');return {aria:node?.getAttribute('aria-label'),label:node?.querySelector('.sync-label')?.getAttribute('data-label')||node?.innerText}};
 const fields=()=>[...document.querySelectorAll('tr[data-draft-id]')].map(row=>({id:row.dataset.draftId,status:row.dataset.recordStatus,fields:[...row.querySelectorAll('input,select,textarea')].map(n=>({name:n.name,type:n.type,value:n.value}))}));
 window.readNativeFields=fields;
 window.nativeEvidence.push({event:'start',time:performance.now(),sync:sync()});
 for(const event of ['focusin','keydown','beforeinput','input'])document.addEventListener(event,e=>{if(e.target.matches('input[name=weight],input[name=reps]'))window.nativeEvidence.push({event,time:performance.now(),metric:e.target.name,value:e.target.value,key:e.key,inputType:e.inputType,rowStatus:e.target.closest('tr')?.dataset.recordStatus,sync:sync()})},true);
 new MutationObserver(()=>window.nativeEvidence.push({event:'sync',time:performance.now(),sync:sync()})).observe(document.querySelector('.sync-indicator'),{subtree:true,attributes:true,childList:true,characterData:true});
}