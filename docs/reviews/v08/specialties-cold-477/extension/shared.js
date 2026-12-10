export async function ask(message) {
  const reply = await chrome.runtime.sendMessage(message);
  if (!reply?.ok) throw new Error(reply?.error || 'The note could not be saved. Try again.');
  return reply;
}
export function domain(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}
export function shortDate(timestamp) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(timestamp);
}
export function failure(error) {
  return /quota/i.test(error.message) ? 'Storage is full. Remove a saved note, then try again.' : 'Could not save. Your text is still here — try again.';
}
export function mark(text, target, kind = '') {
  target.textContent = text;
  target.dataset.kind = kind;
}
export function restoreSelection(field, draft) {
  field.focus();
  if (Number.isInteger(draft?.selectionStart)) field.setSelectionRange(draft.selectionStart, draft.selectionEnd);
  else field.setSelectionRange(field.value.length, field.value.length);
  if (draft?.scrollTop) field.scrollTop = draft.scrollTop;
}
