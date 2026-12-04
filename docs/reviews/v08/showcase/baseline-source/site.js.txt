'use strict';
const preview = document.querySelector('#demo-frame');
let scene = 'inbox', mode = 'after';
const scenes = ['inbox','editor','analytics'], modes = ['before','after'];
const notes = {
  inbox: 'Try: search for Maya, reply, then archive and undo.',
  editor: 'Try: edit a document, switch layouts, save, then reopen it.',
  analytics: 'Try: change the range, compare the table, and export CSV.'
};
function send(extra={}) {
  preview.contentWindow?.postMessage({type:'productive-ui-demo',scene,mode,...extra},location.origin==='null'?'*':location.origin);
}
function updatePreview(transmit=true) {
  if(transmit)send();
  preview.title = 'Interactive ' + scene + ' in the ' + (mode === 'after' ? 'improved' : 'original') + ' layout';
  document.querySelector('#open-demo').href = 'demo/?scene=' + scene + '&mode=' + mode + '&embed=1';
  document.querySelector('#scene-note').textContent = notes[scene];
  const proof = window.productiveEvidence?.[scene];
  if(proof){document.querySelector('#proof-value').textContent=proof.value;document.querySelector('#proof-label').textContent=proof.label;}
  document.querySelectorAll('[data-scene]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === scene)));
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
}
document.querySelectorAll('[data-scene]').forEach(b => b.addEventListener('click', () => { scene = b.dataset.scene; updatePreview(); }));
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; updatePreview(); }));
document.querySelector('#reset-preview').addEventListener('click',()=>send({reset:true}));
window.addEventListener('message', event=>{
  if(event.source!==preview.contentWindow||event.origin!==location.origin||event.data?.type!=='productive-ui-state')return;
  if(scenes.includes(event.data.scene)&&modes.includes(event.data.mode)){scene=event.data.scene;mode=event.data.mode;updatePreview(false);}
});
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const text = document.getElementById(b.dataset.copy).textContent;
  try {
    await navigator.clipboard.writeText(text);
    b.textContent = 'Copied';
    document.querySelector('#copy-status').textContent = 'Copied to clipboard.';
    setTimeout(() => { b.textContent = 'Copy'; }, 1800);
  } catch {
    const selection = window.getSelection(), range = document.createRange();
    range.selectNodeContents(document.getElementById(b.dataset.copy));
    selection.removeAllRanges(); selection.addRange(range);
    b.textContent='Selected';
    document.querySelector('#copy-status').textContent = 'Text selected. Press Control or Command C to copy.';
    setTimeout(() => { b.textContent = 'Copy'; }, 1800);
  }
}));
preview.addEventListener('load',()=>updatePreview());
updatePreview(false);
