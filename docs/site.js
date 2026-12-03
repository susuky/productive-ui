'use strict';
const preview = document.querySelector('#demo-frame');
let scene = 'inbox', mode = 'after';
const notes = {
  inbox: 'Search, reply, archive, and undo. The same sample conversations in both layouts.',
  editor: 'Choose a document, edit it, and save. Your sample work stays when you switch layouts.',
  analytics: 'Change the time range. Inspect the chart and its data. Missing days stay visible.'
};
function updatePreview() {
  preview.contentWindow?.postMessage({type:'productive-ui-demo',scene,mode}, location.origin === 'null' ? '*' : location.origin);
  preview.title = 'Interactive ' + scene + ' in the ' + (mode === 'after' ? 'improved' : 'original') + ' layout';
  document.querySelector('#open-demo').href = 'demo/?scene=' + scene + '&mode=' + mode;
  document.querySelector('#scene-note').textContent = notes[scene];
  document.querySelectorAll('[data-scene]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === scene)));
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
}
document.querySelectorAll('[data-scene]').forEach(b => b.addEventListener('click', () => { scene = b.dataset.scene; updatePreview(); }));
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; updatePreview(); }));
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
    document.querySelector('#copy-status').textContent = 'Text selected. Press Control or Command C to copy.';
  }
}));

preview.addEventListener('load', updatePreview);
