import { ask, domain, failure, mark, restoreSelection } from './shared.js';
const $ = selector => document.querySelector(selector);
const field = $('#note');
let tab, record, draftKey, generation = 0, saving = false;
function draftValue() { return { title: record.title, url: record.url, note: field.value, id: record.id, selectionStart: field.selectionStart, selectionEnd: field.selectionEnd, scrollTop: field.scrollTop }; }
async function persistDraft() {
  if (!record) return;
  const version = ++generation;
  mark('Saving draft…', $('#draft-status'));
  try { await ask({ type: 'draft', key: draftKey, value: draftValue() }); if (version === generation) mark('Draft saved', $('#draft-status')); }
  catch (error) { if (version === generation) mark(failure(error), $('#draft-status'), 'error'); }
}
field.addEventListener('input', () => { $('#save').textContent = record?.saved ? 'Save changes →' : 'Save to notes →'; persistDraft(); });
field.addEventListener('select', () => { if (record && field.value !== record.note) persistDraft(); });
$('#open-notes').addEventListener('click', () => {
  if (!tab?.windowId) return;
  chrome.sidePanel.open({ windowId: tab.windowId }).then(() => window.close()).catch(error => mark(error.message, $('#save-status'), 'error'));
});
$('.brand').addEventListener('click', event => { event.preventDefault(); $('#open-notes').click(); });
$('#capture-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (saving || !record) return;
  saving = true; const version = generation; const snapshot = { ...record, note: field.value };
  $('#save').disabled = true; mark('Saving…', $('#save-status'));
  try {
    const reply = await ask({ type: 'save', record: snapshot, draftKey });
    record = { ...reply.note, saved: true };
    if (version === generation) { mark('Saved to your notes', $('#save-status')); mark('', $('#draft-status')); $('#save').textContent = 'Saved ✓'; }
    else mark('Saved. Your newer draft is kept.', $('#save-status'));
    const state = await ask({ type: 'read' }); $('#count').textContent = state.notes.length;
  } catch (error) { mark(failure(error), $('#save-status'), 'error'); $('#save').textContent = 'Try saving again →'; }
  finally { saving = false; $('#save').disabled = false; }
});
async function init() {
  try {
    [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const state = await ask({ type: 'read' }); $('#count').textContent = state.notes.length;
    if (!tab?.url || !/^https?:/.test(tab.url)) { $('#capture').hidden = true; $('#restricted').hidden = false; $('#save').hidden = true; return; }
    const existing = state.notes.find(note => note.url === tab.url);
    draftKey = 'draft:capture:' + tab.url;
    const draft = state.drafts[draftKey];
    record = existing ? { ...existing, saved: true } : { id: draft?.id || crypto.randomUUID(), title: tab.title || tab.url, url: tab.url, note: '', createdAt: Date.now(), saved: false };
    $('#source-title').textContent = record.title; $('#source-url').textContent = domain(record.url) + ' ↗'; $('#source-url').href = record.url; $('#source-url').title = record.url;
    field.value = draft?.note ?? record.note; field.disabled = false; $('#save').disabled = false;
    $('#save').textContent = existing ? 'Save changes →' : 'Save to notes →';
    if (draft) mark('Draft restored', $('#draft-status')); else if (existing) mark('Already in your notes', $('#draft-status'));
    restoreSelection(field, draft);
  } catch (error) { mark(failure(error), $('#save-status'), 'error'); }
}
init();
