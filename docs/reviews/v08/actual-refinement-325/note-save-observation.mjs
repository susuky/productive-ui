export async function beginNoteSaveObservation(sessionId) {
  const report = { sessionId, started: new Date().toISOString(), states: [] };
  async function readStored() {
    const databases = await indexedDB.databases();
    const name = databases.find(x => x.name?.startsWith('atlas-v1-'))?.name;
    if (!name) throw Error('Atlas database unavailable for read-only observation');
    const owner = name.slice('atlas-v1-'.length);
    const db = await new Promise((resolve,reject) => {const q=indexedDB.open(name);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
    try {
      return await new Promise((resolve,reject) => {
        const tx=db.transaction(['records','meta'],'readonly');
        const row=tx.objectStore('records').get('sessions:'+sessionId);
        const draft=tx.objectStore('meta').get('session-note:v1:'+owner+':'+sessionId);
        tx.oncomplete=()=>resolve({at:new Date().toISOString(),performanceNow:performance.now(),database:name,committedNote:row.result?.data?.note,draft:draft.result?.value});
        tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
      });
    } finally {db.close();}
  }
  report.beforeStored=await readStored();
  let previous='',closedRead;
  const capture=reason=>{
    const dialog=document.querySelector('dialog[open]'),form=dialog?.querySelector('.workout-form');
    const submit=form?.querySelector('button[type=submit]');
    const state={at:new Date().toISOString(),performanceNow:performance.now(),reason,dialogOpen:!!dialog,
      ariaBusy:form?.getAttribute('aria-busy'),submit:submit?.textContent,submitDisabled:submit?.disabled,
      noteStatus:dialog?.querySelector('.session-note-status')?.textContent,
      workoutStatus:document.querySelector('.session-save-state')?.textContent};
    const signature=JSON.stringify([state.dialogOpen,state.ariaBusy,state.submit,state.submitDisabled,state.noteStatus,state.workoutStatus]);
    if(signature!==previous||reason==='submit-click'){report.states.push(state);previous=signature;}
    if(!state.dialogOpen&&!closedRead){report.dialogClosedAt=state.at;closedRead=readStored().then(value=>report.storedAfterCompletion=value);}
  };
  const observer=new MutationObserver(()=>capture('DOM mutation'));
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});
  const click=e=>{if(e.target.closest('form.workout-form button[type=submit]'))capture('submit-click');};
  document.addEventListener('click',click,true);capture('before-click');
  window.__325NoteSaveObservation={report,finish:async()=>{capture('final');observer.disconnect();document.removeEventListener('click',click);if(closedRead)await closedRead;else report.storedAtFinish=await readStored();return report;}};
}
export async function finishNoteSaveObservation() {return await window.__325NoteSaveObservation.finish();}
