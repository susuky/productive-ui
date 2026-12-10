import { ask, domain, shortDate, failure, mark, restoreSelection } from './shared.js';
const $ = selector => document.querySelector(selector);
let state = { notes: [], drafts: {}, panel: { query: '', selectedId: null, mode: 'read' } };
let selected = null, mode = 'read', generation = 0, saving = false, listScroll = 0;
const noteField = $('#edit-note'), titleField = $('#edit-title');
function panelState() { return { query: $('#search').value, selectedId: selected?.id || null, mode, listScroll }; }
async function keepPanel() { try { await ask({ type: 'panel', value: panelState() }); } catch(error) { mark(failure(error), $('#detail-status'), 'error'); } }
function itemDraftKey(id) { return 'draft:note:' + id; }
function renderList() {
  const query = $('#search').value.toLocaleLowerCase();
  const matches = state.notes.filter(note => [note.title, note.note, note.url].some(value => value.toLocaleLowerCase().includes(query)));
  $('#total').textContent = state.notes.length + (state.notes.length === 1 ? ' note' : ' notes');
  const fragment = document.createDocumentFragment();
  if (!matches.length) {
    const empty = document.createElement('div'); empty.className = 'empty';
    const title = document.createElement('h2'); title.textContent = query ? 'No matching notes' : 'Keep the thought with its source.';
    const copy = document.createElement('p'); copy.textContent = query ? 'Try a different word or source.' : 'Open a research page and click Margin in the toolbar to save your first note.';
    empty.append(title, copy); fragment.append(empty);
  }
  for (const note of matches) {
    const button = document.createElement('button'); button.className = 'note-row'; button.dataset.id = note.id;
    const source = document.createElement('span'); source.className = 'row-source'; source.textContent = domain(note.url);
    const title = document.createElement('span'); title.className = 'row-title'; title.textContent = note.title;
    const excerpt = document.createElement('span'); excerpt.className = 'row-excerpt'; excerpt.textContent = state.drafts[itemDraftKey(note.id)]?.note ?? note.note;
    const meta = document.createElement('span'); meta.className = 'row-meta'; meta.textContent = state.drafts[itemDraftKey(note.id)] ? 'Draft kept' : shortDate(note.updatedAt);
    button.append(source,title,excerpt,meta); button.addEventListener('click', () => openNote(note.id)); fragment.append(button);
  }
  $('#results').replaceChildren(fragment);
  $('#collection-status').textContent = query ? matches.length + ' ' + (matches.length === 1 ? 'match' : 'matches') : '';
}
function showRead() {
  $('#note-title').textContent = selected.title;
  $('#note-body').textContent = selected.note || 'No note added.';
  $('#note-body').classList.toggle('muted', !selected.note);
  $('#detail-source').textContent = domain(selected.url) + ' ↗'; $('#detail-source').href = selected.url; $('#detail-source').title = selected.url;
  $('#read-view').hidden = mode === 'edit'; $('#edit-form').hidden = mode !== 'edit'; $('#save-edit').hidden = mode !== 'edit'; $('#edit').hidden = mode === 'edit';
}
async function openNote(id, restoring = false) {
  listScroll = $('#results').scrollTop;
  selected = state.notes.find(note => note.id === id); if (!selected) return;
  const draft = state.drafts[itemDraftKey(id)];
  mode = draft || (restoring && state.panel.mode === 'edit') ? 'edit' : 'read';
  $('#collection').hidden = true; $('#detail').hidden = false;
  showRead();
  titleField.value = draft?.title ?? selected.title; noteField.value = draft?.note ?? selected.note;
  mark(draft ? 'Draft restored' : 'Saved ' + shortDate(selected.updatedAt), $('#detail-status'));
  if (mode === 'edit') restoreSelection(noteField, draft);
  else if (!restoring) $('#edit').focus();
  keepPanel();
}
function backToList() {
  selected = null; mode = 'read'; $('#collection').hidden = false; $('#detail').hidden = true;
  renderList(); $('#results').scrollTop = listScroll; $('#search').focus(); keepPanel();
}
$('#back').addEventListener('click', backToList);
$('#search').addEventListener('input', () => { listScroll = 0; renderList(); keepPanel(); });
$('#edit').addEventListener('click', () => { mode = 'edit'; showRead(); restoreSelection(noteField); keepPanel(); });
async function saveDraft() {
  if (!selected) return;
  const version = ++generation; $('#detail-status').setAttribute('aria-live', 'off');
  const key = itemDraftKey(selected.id);
  const value = { title: titleField.value, note: noteField.value, selectionStart: noteField.selectionStart, selectionEnd: noteField.selectionEnd, scrollTop: noteField.scrollTop };
  state.drafts[key] = value; mark('Saving draft…', $('#detail-status'));
  try { await ask({ type: 'draft', key, value }); if (version === generation) mark('Draft saved', $('#detail-status')); }
  catch (error) { if (version === generation) mark(failure(error), $('#detail-status'), 'error'); }
}
for(const field of [titleField,noteField]) field.addEventListener('input', saveDraft);
noteField.addEventListener('select', () => { if(selected && (noteField.value !== selected.note || titleField.value !== selected.title)) saveDraft(); });
$('#edit-form').addEventListener('submit', async event => {
  event.preventDefault(); if (saving || !selected) return;
  saving = true; $('#detail-status').setAttribute('aria-live', 'polite'); const id = selected.id, version = generation;
  const snapshot = { ...selected, title: titleField.value, note: noteField.value };
  $('#save-edit').disabled = true; mark('Saving…', $('#detail-status'));
  try {
    const reply = await ask({ type: 'save', record: snapshot, draftKey: itemDraftKey(id) });
    state.notes = state.notes.map(note => note.id === id ? reply.note : note);
    if (selected?.id === id) { selected = reply.note; if (version === generation) { delete state.drafts[itemDraftKey(id)]; mark('Saved', $('#detail-status')); } else mark('Saved · newer draft kept', $('#detail-status')); }
  } catch(error) { mark(failure(error), $('#detail-status'), 'error'); }
  finally { saving = false; $('#save-edit').disabled = false; }
});
$('#delete').addEventListener('click', () => { $('#delete-title').textContent = selected.title; $('#delete-dialog').showModal(); });
$('#delete-dialog').addEventListener('close', async () => {
  if ($('#delete-dialog').returnValue !== 'delete' || !selected) return;
  try { await ask({ type: 'delete', id: selected.id }); state = await ask({ type: 'read' }); backToList(); mark('Note deleted', $('#collection-status')); }
  catch(error) { mark(failure(error), $('#detail-status'), 'error'); }
});
chrome.storage.onChanged.addListener(async (changes, area) => {
  if (area !== 'local' || !Object.keys(changes).some(key => key.startsWith('note:'))) return;
  const fresh = await ask({ type: 'read' }); state.notes = fresh.notes;
  if (!selected) renderList();
  else if (mode === 'read') { const next = state.notes.find(note => note.id === selected.id); if(next){selected = next; showRead();}else backToList(); }
});
async function init() {
  try {
    state = await ask({ type: 'read' }); $('#search').value = state.panel.query || ''; listScroll = state.panel.listScroll || 0;
    renderList(); $('#results').scrollTop = listScroll;
    if (state.panel.selectedId && state.notes.some(note => note.id === state.panel.selectedId)) openNote(state.panel.selectedId, true);
  } catch(error) { mark(failure(error), $('#collection-status'), 'error'); }
}
init();
