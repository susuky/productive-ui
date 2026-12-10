const NOTE = 'note:';
const DRAFT = 'draft:';
let writes = Promise.resolve();

async function readState() {
  const data = await chrome.storage.local.get(null);
  return {
    notes: Object.entries(data).filter(([key]) => key.startsWith(NOTE)).map(([, value]) => value).sort((a, b) => b.updatedAt - a.updatedAt),
    drafts: Object.fromEntries(Object.entries(data).filter(([key]) => key.startsWith(DRAFT))),
    panel: data.panel || { selectedId: null, mode: 'read', query: '' }
  };
}
async function handle(message) {
  if (message.type === 'read') return readState();
  if (message.type === 'draft') {
    await chrome.storage.local.set({ [message.key]: message.value });
    return {};
  }
  if (message.type === 'panel') {
    await chrome.storage.local.set({ panel: message.value });
    return {};
  }
  if (message.type === 'save') {
    const record = message.record;
    const key = NOTE + record.id;
    const previous = (await chrome.storage.local.get([key, message.draftKey]));
    const old = previous[key];
    const unchanged = old && old.title === record.title && old.note === record.note && old.url === record.url;
    const note = unchanged ? old : { id: record.id, title: record.title, url: record.url, note: record.note, createdAt: old?.createdAt || record.createdAt || Date.now(), updatedAt: Date.now() };
    await chrome.storage.local.set({ [key]: note });
    const draft = previous[message.draftKey];
    if (draft && draft.title === record.title && draft.note === record.note) await chrome.storage.local.remove(message.draftKey);
    return { note };
  }
  if (message.type === 'delete') {
    const key = NOTE + message.id;
    const data = await chrome.storage.local.get(key);
    const note = data[key];
    const keys = [key, DRAFT + 'note:' + message.id];
    if (note) keys.push(DRAFT + 'capture:' + note.url);
    await chrome.storage.local.remove(keys);
    return {};
  }
  throw new Error('Unknown action');
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (sender.id !== chrome.runtime.id || !['read','draft','panel','save','delete'].includes(message.type)) return;
  const operation = writes.then(() => handle(message));
  writes = operation.catch(() => {});
  operation.then(value => sendResponse({ ok: true, ...value }), error => sendResponse({ ok: false, error: error.message }));
  return true;
});
