'use strict';

const { key, intervals, day, deck, add, dueToday, grade, undo, remove, parseCSV, read } = Recall;
const $ = selector => document.querySelector(selector);
const panel = $('#panel');
const library = $('#library');
const confirmation = $('#confirm');
const t = (en, zh) => state.locale === 'en' ? en : zh;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const current = () => state.decks[state.selected];
const icons = {
  stack: '<path fill="currentColor" stroke="none" d="M2 8h12q1 0 1 1v10q0 1-1 1H2q-1 0-1-1V9q0-1 1-1M5 6q0-1.5 2-1.5h11q1 0 1 1V16q0 1-2 1V9q0-3-3-3zm4-3q0-1.5 2-1.5h11q1 0 1 1V13q0 1-2 1V6q0-3-3-3z"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  again: '<path d="M3 10a9 9 0 0 1 16-3l2 2m0-6v6h-6M21 14a9 9 0 0 1-16 3l-2-2m0 6v-6h6"/>',
  check: '<path d="m3 12 6 6L21 6"/>',
  undo: '<path d="M9 4 3 10l6 6M3 10h12a6 5 0 0 1 0 10h-3"/>',
  pencil: '<path d="m3 21 1.6-6.1L16.8 2.7q1.5-1.5 3 0l1.5 1.5q1.5 1.5 0 3L9.1 19.4zM15 4.5l4.5 4.5"/>',
  download: '<path d="M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5"/>',
  upload: '<path d="M12 16V3M7 8l5-5 5 5M3 15v5h18v-5"/>',
  language: '<path d="M2 5h13M8 2v3m4 0Q11 13 3 17M5 9q2 4 6 6m1 6 5-13 5 13m-8-4h6"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  flip: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 2v20" stroke-dasharray="3 3"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[name]}</svg>`;
const button = (action, label, symbol = '', css = '') => `<button type="button" data-action="${action}" class="${css}">${symbol ? icon(symbol) : ''}${label}</button>`;
const iconButton = (action, label, symbol) => `<button type="button" class="icon" data-action="${action}" aria-label="${label}">${icon(symbol)}</button>`;
const nextLabel = n => n === 1 ? t('Tomorrow', '明天') : t(`In ${n} days`, `${n} 天後`);
const formatDate = date => new Date(date + 'T12:00:00').toLocaleDateString(state.locale, { year: 'numeric', month: 'short', day: 'numeric' });
const cardCount = n => t(n === 1 ? '1 card' : `${n} cards`, `${n} 張卡片`);

let state = { app: 'Recall', version: 1, locale: navigator.language.startsWith('zh') ? 'zh-Hant' : 'en', decks: [], selected: null, draft: null };
let today = day();
let unreadable = false;
let stored = null;
let pending = false;
let conflict = false;
try {
  const resume = sessionStorage.getItem(key);
  if (resume) {
    ({ stored, state } = JSON.parse(resume));
    pending = true;
  } else {
    stored = localStorage.getItem(key);
    if (stored) state = read(stored);
  }
} catch {
  unreadable = true;
}
// Keep queued and conflicting edits in this tab across a browser reload.
window.addEventListener('pagehide', () => {
  if (pending && !unreadable) sessionStorage.setItem(key, JSON.stringify({ stored, state }));
});

function storageNotice() {
  let html = unreadable
    ? t('Couldn’t open your saved decks. This session won’t overwrite them. Export before closing.', '無法讀取牌組，已保留原始資料。關閉前請匯出這次的內容。')
    : t('Couldn’t save here. Free up browser storage and retry, or export before closing.', '儲存失敗。請清出瀏覽器空間後重試，或在關閉前匯出。');
  if (conflict) html = t('Another tab saved changes. Export your edits before closing this tab.', '其他分頁已更新牌組。關閉前請先匯出這個分頁的修改。');
  const recovery = conflict ? button('reload', t('Open saved decks', '開啟已存牌組')) : button('retry', t('Retry', '重試'));
  const notice = panel.open && $('#draft-notice') || $('#notice');
  notice.innerHTML = html + (unreadable ? '' : recovery) + button('export', t('Export JSON', '匯出 JSON'));
  notice.hidden = false;
}

// Apply a finished change to an idle tab without switching away from its deck.
function syncDecks() {
  if (unreadable || pending || state.draft || panel.open || library.open || confirmation.open) return;
  const latest = localStorage.getItem(key);
  if (!latest || latest === stored) return;
  const next = read(latest);
  if (next.draft) return;
  if (current() && next.decks[state.selected]?.name === current().name) next.selected = state.selected;
  stored = latest;
  state = next;
  state.decks.forEach(dueToday);
  render();
}
window.addEventListener('storage', event => {
  if (event.key === key) syncDecks();
});

function save() {
  pending = true;
  return navigator.locks ? navigator.locks.request(key, write) : write();
}

function write() {
  if (!unreadable) {
    try {
      // A dialog or a delayed storage event can leave the tab on an older snapshot.
      conflict = localStorage.getItem(key) !== stored;
      if (conflict) {
        storageNotice();
        return false;
      }
      const next = JSON.stringify(state);
      localStorage.setItem(key, next);
      stored = next;
      pending = false;
      sessionStorage.removeItem(key);
      for (const node of document.querySelectorAll('#notice, #draft-notice')) node.hidden = true;
      return true;
    } catch {
      // Keep the current work in memory so it can be exported.
    }
  }
  storageNotice();
  return false;
}

function examples() {
  state.decks = [
    deck(t('French outdoors', '戶外法文'), 0, [
      ['le sentier', t('the trail', '小徑')], ['le ruisseau', t('the stream', '小溪')],
      ['la cime', t('the summit', '山頂')], ['la clairière', t('a clearing in the woods', '林間空地')],
      ['la mousse', t('moss', '苔蘚')], ['le rivage', t('the shore', '岸邊')],
      ['la brume', t('mist', '薄霧')], ['le chêne', t('the oak tree', '橡樹')]
    ]),
    deck(t('City Japanese', '城市日文'), 1, [
      ['改札口', t('ticket gate', '驗票口')], ['乗り換え', t('transfer', '轉乘')],
      ['交差点', t('intersection', '十字路口')], ['歩道橋', t('footbridge', '人行天橋')],
      ['商店街', t('shopping street', '商店街')], ['終電', t('last train', '末班車')]
    ]),
    deck(t('Music theory', '基礎樂理'), 2, [
      [t('Which notes form a C major triad?', 'C 大三和弦由哪些音組成？'), 'C, E, G'],
      [t('How many semitones make an octave?', '一個八度有幾個半音？'), '12'],
      [t('Which key has one sharp and starts on G?', '以 G 音為主音，調號有一個升記號的是哪個大調？'), t('G major', 'G 大調')],
      [t('What does crescendo mean?', 'crescendo 是什麼意思？'), t('Gradually louder', '漸強')]
    ])
  ];
  state.selected = 0;
  update();
}

// Imported copies keep their original names and a distinct label in the picker.
function deckLabel(index) {
  const d = state.decks[index];
  const sameName = state.decks.filter(other => other.name === d.name);
  const suffix = sameName.length > 1 ? ' · ' + (sameName.indexOf(d) + 1) + '/' + sameName.length : '';
  return escape(d.name) + suffix;
}

function deckList() {
  return `<ul>${state.decks.map((d, i) =>
    `<li><button type="button" data-action="pick" data-index="${i}" data-color="${d.color}" ${i === state.selected ? 'aria-current="true"' : ''}>
      ${icon('stack')}<bdi>${deckLabel(i)}</bdi>
      <span class="count">${d.queue.length}<span class="sr"> ${t('due', '張待複習')}</span></span>
    </button></li>`).join('')}</ul>`;
}

function renderRail() {
  $('#rail').innerHTML = `<div class="brand" translate="no">${icon('stack')}Recall</div>
    ${state.decks.length ? `<nav aria-label="${t('Decks', '牌組')}">
      <div class="line"><strong>${t('Decks', '牌組')}</strong>${iconButton('new', t('New deck', '新增牌組'), 'plus')}</div>
      ${deckList()}</nav>${button('decks', t('Decks', '牌組'), 'layers', 'mobile')}` : ''}
    <div class="tools">
      <a class="back-gallery" href="../../work/" aria-label="${t('Back to The work', '返回作品集')}"><span class="back-glyph" aria-hidden="true">←</span><span>${t('The work', '作品集')}</span></a>
      ${button('backup', `<span>${t('Backup', '備份')}</span>`, 'download', 'backup')}
      <button type="button" data-action="language" aria-label="${t('English — switch to 繁體中文', '繁體中文 — 切換至 English')}">${icon('language')}<span>${t('English', '繁體中文')}</span></button>
    </div>`;
  $('.backup').setAttribute('aria-label', t('Backup', '備份'));
}

function welcome() {
  return `<div class="sheet welcome first-deck" tabindex="-1">
    ${icon('stack')}
    <h1>${t('Daily flashcards', '每日單字卡')}</h1>
    <p>${t('Review offline. Missed cards come back this round.', '離線複習，記不住的卡片會在這回合再出現。')}</p>
    <div class="start">${button('new', t('Create a deck', '建立牌組'), 'plus', 'primary')}
      ${button('csv', t('Import CSV', '匯入 CSV'), 'upload', 'outline')}</div>
    <div class="start secondary">${button('sample', t('Try sample decks', '試用範例牌組'), '', 'inline')}
      ${button('restore', t('Import backup', '匯入備份'), '', 'inline')}</div>
  </div>`;
}

function review(d) {
  const i = d.queue[0];
  const c = d.cards[i];
  const learned = d.cards.filter(card => card.reviewed === today && card.due > today).length;
  const total = learned + d.queue.length;
  const progress = t(`${learned} of ${total} reviewed today`, `今日已複習 ${learned}／${total} 張`);
  const counter = total ? `<div class="meter"><label for="progress">${progress}</label>
    <progress id="progress" max="${total}" value="${learned}"></progress></div>` : '';
  const header = `<div class="progress line">${counter}${d.undo ? button('undo', t('Undo', '復原'), 'undo') : ''}</div>`;
  if (!c) {
    const next = d.cards.reduce((first, card) => first && first < card.due ? first : card.due, '');
    const other = state.decks.findIndex(item => item.queue.length);
    return `${header}<div class="sheet welcome" tabindex="-1">
      ${icon(next ? 'check' : 'stack')}
      <h2>${next ? t('Done for today', '今天複習完了') : t('No cards yet', '還沒有卡片')}</h2>
      ${next ? `<p>${t('Next review', '下次複習')} · ${formatDate(next)}</p>` : ''}
      <div class="start">${!next ? button('add', t('Add a card', '新增卡片'), 'plus', 'primary') + button('csv', t('Import CSV', '匯入 CSV'), 'upload', 'outline')
        : other >= 0 ? button('next', t('Review', '複習') + ' ' + deckLabel(other), 'layers', 'primary') : ''}</div></div>`;
  }
  const prompt = `<span class="term ${c.front.length > 20 ? 'phrase' : ''}" dir="auto">${escape(c.front)}</span>`;
  const reveal = t('Show answer', '看答案');
  const number = n => String(n).padStart(2, '0');
  const gradeButton = (action, symbol, label, when, css) =>
    button(action, `<span>${label}<small>${when}</small></span>`, symbol, css);
  return `${header}
    <article class="sheet">
      <div class="line">
        <span class="index"><span class="sr">${t('Card', '卡片')} </span>${number(i + 1)} / ${number(d.cards.length)}</span>
        ${iconButton('edit', t('Edit card', '編輯卡片'), 'pencil')}
      </div>
      ${d.revealed
        ? `<div id="answer" tabindex="-1">${prompt}<span class="meaning" dir="auto">${escape(c.back)}</span></div>`
        : `<button type="button" data-action="reveal" class="question">${prompt}<span class="sr">${reveal}</span></button>`}
    </article>
    <div class="ratings">
      ${d.revealed
        ? gradeButton('again', 'again', t('Again', '再考一次'), t('This round', '本回合'), 'outline') +
          gradeButton('known', 'check', t('Got it', '記住了'), nextLabel(intervals[c.level]), 'primary')
        : button('reveal', reveal, 'flip', 'primary')}
    </div>`;
}

function render(focus = false) {
  const d = current();
  document.documentElement.lang = state.locale;
  document.title = d ? d.name + ' — Recall' : t('Recall by Productive UI — Offline flashcards with spaced repetition', 'Recall by Productive UI — 離線間隔複習單字卡');
  $('#skip').textContent = t('Skip to cards', '跳到卡片');
  renderRail();
  $('#toolbar').innerHTML = d ? `<h1><button type="button" data-action="settings" aria-label="${deckLabel(state.selected)} · ${t('Deck settings', '牌組設定')}"><bdi>${deckLabel(state.selected)}</bdi>${icon('down')}</button></h1>
    <div class="actions">${d.cards.length ? button('all', `<span>${t('All cards', '所有卡片')}</span>`, 'layers', 'outline')
      + button('add', `<span>${t('Add card', '新增卡片')}</span>`, 'plus', 'outline') : ''}</div>` : '';
  const desk = $('#desk');
  desk.dataset.color = d?.color ?? 0;
  desk.innerHTML = d ? review(d) : welcome();
  if (focus) desk.querySelector('.question, #answer, .welcome')?.focus();
}

function update(focus = true) {
  const saved = save();
  render(focus);
  return saved;
}

function refreshDay() {
  if (day() === today) return;
  today = day();
  state.decks.forEach(dueToday);
  update(false);
}

function watchMidnight() {
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  setTimeout(() => { refreshDay(); watchMidnight(); }, Math.max(1, midnight - Date.now()));
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    syncDecks();
    refreshDay();
  }
});
watchMidnight();
state.decks.forEach(dueToday);
render();
if (unreadable) storageNotice();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');

function openDialog(dialog, title, content) {
  dialog.innerHTML = `<div class="line"><h1 id="${dialog.id}-title">${title}</h1>${iconButton('close', t('Close', '關閉'), 'close')}</div>${content}`;
  if (!dialog.open) dialog.showModal();
  else (dialog.querySelector('[autofocus]') || dialog.querySelector('[data-action="close"]')).focus();
  dialog.scrollTop = 0;
}

function confirmAction(title, description, label, run) {
  openDialog(confirmation, title, `<p>${description}</p><div class="actions">
    <button type="button" data-action="close" autofocus>${t('Cancel', '取消')}</button>
    <button type="button" class="primary danger">${label}</button></div>`);
  confirmation.querySelector('.primary').onclick = () => { confirmation.close(); run(); };
}

function openEditor(f) {
  const isCard = f.kind === 'card';
  const original = isCard
    ? (current().cards[f.index] || { front: '', back: '' })
    : { name: f.kind === 'new' ? '' : current().name };
  const creating = f.kind === 'new' || (isCard && f.index === null);
  const title = isCard ? (creating ? t('Add card', '新增卡片') : t('Edit card', '編輯卡片'))
    : creating ? t('New deck', '新增牌組') : t('Rename deck', '重新命名牌組');
  const fields = isCard
    ? `<div class="field"><label for="front">${t('Question', '題目')}</label><textarea id="front" name="front" rows="3" required autofocus></textarea></div>
       <div class="field"><label for="back">${t('Answer', '答案')}</label><textarea id="back" name="back" rows="3" required></textarea></div>`
    : `<label for="name">${t('Deck name', '牌組名稱')}</label><input id="name" name="name" required autofocus>`;
  const saveLabel = f.kind === 'new' ? t('Create deck', '建立') : t('Save', '儲存');
  const csv = isCard && creating ? button('csv', t('Import CSV', '匯入 CSV'), 'upload', 'inline') : '';
  openDialog(panel, title, `${csv}<form method="dialog" novalidate>${fields}
    <div role="alert" id="error"></div><div role="alert" id="draft-notice" hidden></div>
    <div class="actions">
    ${isCard && !creating ? button('deleteCard', t('Delete', '刪除'), '', 'danger') : ''}
    ${isCard && creating ? `<button type="submit" name="more" class="outline">${t('Save & add another', '儲存並新增下一張')}</button>` : button('close', t('Cancel', '取消'))}
    <button type="submit" class="primary">${saveLabel}</button></div>
    <div role="status"></div></form>`);
  const form = panel.querySelector('form');
  const fieldsToSave = isCard ? ['front', 'back'] : ['name'];
  for (const name of fieldsToSave) form.elements.namedItem(name).value = f[name];
  form.oninput = event => {
    clearError();
    f[event.target.name] = event.target.value;
    state.draft = fieldsToSave.every(name => f[name] === original[name]) ? null : f;
    save();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const missing = fieldsToSave.find(name => !f[name].trim());
    if (missing) return fieldError($('#' + missing), t('Fill in this field.', '請填寫這個欄位。'));
    if (isCard) {
      if (creating) add(current(), [[f.front, f.back]]);
      else Object.assign(current().cards[f.index], { front: f.front, back: f.back });
    } else if (creating) {
      state.selected = state.decks.push(deck(f.name.trim(), state.decks.length % 5)) - 1;
    } else current().name = f.name.trim();
    state.draft = null;
    const more = event.submitter?.name === 'more';
    if (!more) panel.close();
    const saved = update(!more && !library.open);
    if (library.open) refreshList(f.index);
    if (more) {
      openEditor({ kind: 'card', index: null, front: '', back: '' });
      $('#front').focus();
      const status = $('#panel [role="status"]');
      if (!await saved) return storageNotice();
      if (status.isConnected) status.textContent = t('Saved.', '已儲存。');
    }
  };
  if (isCard && !creating) panel.querySelector('[data-action="deleteCard"]').onclick = () => {
    confirmAction(t('Delete card?', '刪除卡片？'), escape(current().cards[f.index].front), t('Delete', '刪除'), () => {
      remove(current(), f.index);
      state.draft = null;
      panel.close();
      if (!current().cards.length) library.close();
      update(!library.open);
      if (library.open) refreshList(Math.min(f.index, current().cards.length - 1));
    });
  };
}

function fieldError(node, message) {
  $('#error').textContent = message;
  node.setAttribute('aria-invalid', 'true');
  node.setAttribute('aria-describedby', 'error');
  node.focus();
}

function clearError() {
  $('#error').textContent = '';
  const node = panel.querySelector('[aria-invalid]');
  node?.removeAttribute('aria-invalid');
  node?.removeAttribute('aria-describedby');
}

function dismissPanel(then = () => {}) {
  const close = () => {
    panel.close();
    if (state.draft) { state.draft = null; save(); }
    then();
  };
  if (state.draft) {
    confirmAction(t('Discard changes?', '捨棄變更？'), t('Your draft will be deleted.', '這份草稿會被刪除。'), t('Discard', '捨棄'), close);
  } else close();
}
panel.addEventListener('cancel', event => {
  if (state.draft) { event.preventDefault(); dismissPanel(); }
});

function edit(index) {
  const { front, back } = current().cards[index];
  openEditor({ kind: 'card', index, front, back });
}

document.addEventListener('click', event => {
  const node = event.target.closest('button[data-action]');
  if (!node) return;
  const d = current();
  switch (node.dataset.action) {
    case 'close':
      if (node.closest('dialog') === panel) dismissPanel();
      else node.closest('dialog').close();
      break;
    case 'sample': examples(); break;
    case 'new': openEditor({ kind: 'new', name: '' }); break;
    case 'add': openEditor({ kind: 'card', index: null, front: '', back: '' }); break;
    case 'edit': edit(d.queue[0]); break;
    case 'row': edit(Number(node.dataset.index)); break;
    case 'rename': openEditor({ kind: 'rename', name: d.name }); break;
    case 'reveal': d.revealed = true; update(); break;
    case 'again':
    case 'known': grade(d, node.dataset.action === 'known'); update(); break;
    case 'undo': undo(d); update(); break;
    case 'pick':
    case 'next':
      panel.close();
      state.selected = node.dataset.action === 'next' ? state.decks.findIndex(item => item.queue.length) : Number(node.dataset.index);
      update();
      break;
    case 'language':
      state.locale = t('zh-Hant', 'en');
      update(false);
      $('[data-action="language"]').focus();
      break;
    case 'decks': openDialog(panel, t('Decks', '牌組'), button('new', t('New deck', '新增牌組'), 'plus', 'outline') + deckList()); break;
    case 'settings': deckSettings(); break;
    case 'all': allCards(); break;
    case 'csv': dismissPanel(() => openCSV({ kind: 'csv', source: '', header: false })); break;
    case 'backup': backup(); break;
    case 'restore': backup(); $('#backup-file').click(); break;
    case 'export': exportFile(); break;
    case 'retry': save(); break;
    case 'reload':
      confirmAction(t('Open saved decks?', '開啟已存牌組？'),
        t('Unsaved edits in this tab will be lost.', '這個分頁尚未儲存的修改會消失。'),
        t('Open saved decks', '開啟已存牌組'), () => {
          pending = false;
          sessionStorage.removeItem(key);
          location.reload();
        });
      break;
  }
});

function deckSettings() {
  openDialog(panel, deckLabel(state.selected), `<div class="options">
    ${button('rename', t('Rename deck', '重新命名牌組'), 'pencil')}
    ${button('csv', t('Import CSV', '匯入 CSV'), 'upload')}
    ${button('deleteDeck', t('Delete deck', '刪除牌組'), '', 'danger')}</div>`);
  panel.querySelector('[data-action="deleteDeck"]').onclick = () => {
    const d = current();
    confirmAction(t('Delete deck?', '刪除牌組？'),
      t(`Permanently delete “${deckLabel(state.selected)}” and ${cardCount(d.cards.length)}?`, `永久刪除「${deckLabel(state.selected)}」及其中的 ${cardCount(d.cards.length)}？`),
      t('Delete deck', '刪除牌組'), () => {
        state.decks.splice(state.selected, 1);
        state.selected = state.decks.length ? Math.min(state.selected, state.decks.length - 1) : null;
        panel.close();
        update();
      });
  };
}

function refreshList(index) {
  const query = $('#search').value.toLowerCase().trim();
  const results = current().cards.map((c, i) => {
    if (query && !c.front.toLowerCase().includes(query) && !c.back.toLowerCase().includes(query)) return '';
    const due = c.due > today ? formatDate(c.due) : t('Due now', '待複習');
    return `<li class="card-row"><button type="button" data-action="row" data-index="${i}"><span>
      <bdi>${escape(c.front)}</bdi><bdi>${escape(c.back)}</bdi><small>${due}</small></span>${icon('pencil')}
      <span class="sr">${t('Edit', '編輯')}</span></button></li>`;
  }).join('');
  $('#results').innerHTML = results;
  $('#empty').textContent = results ? '' : t('No cards match.', '找不到相符的卡片。');
  if (index != null) (library.querySelector(`[data-index="${index}"]`) || $('#search')).focus();
}

function allCards() {
  openDialog(library, t('All cards', '所有卡片'), `<search><label for="search">${t('Search questions and answers', '搜尋題目和答案')}</label>
    <input type="search" id="search" name="search" autocapitalize="none" spellcheck="false"></search>
    <p id="empty" role="status"></p><ul id="results"></ul>`);
  $('#search').oninput = () => refreshList();
  refreshList();
}

function filePicker(id, ext, label) {
  return `<label for="${id}" class="file">${icon('upload')}${label}
    <input type="file" id="${id}" accept=".${ext}" name="${id}"></label>`;
}

async function pickFile(input) {
  const file = input.files[0];
  if (!file) return;
  input.value = '';
  try {
    const bytes = await file.arrayBuffer();
    if (input.isConnected && panel.open) return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    if (input.isConnected && panel.open) fieldError(input, t('Can’t read this file. Choose a UTF-8 file.', '無法讀取檔案。請選擇 UTF-8 格式的檔案。'));
  }
}

function previewCSV(plan, label) {
  const { additions, identical, conflicts } = plan;
  const count = (n, en, zh) => '<span><b>' + n + '</b> ' + t(en, zh) + '</span>';
  const summary = count(additions.length, 'new', '新增') + count(identical.length, 'identical', '相同') +
    count(conflicts.length, conflicts.length === 1 ? 'conflict' : 'conflicts', '衝突');
  const choice = (name, value, checked, source, answer) =>
    `<label><input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>
      <span><small>${source}</small><bdi>${escape(answer)}</bdi></span></label>`;
  const questions = conflicts.map(({ front, prior, answers }, n) => {
    const name = 'answer-' + n;
    const target = prior.length < 2 ? '' : `<label class="target">${t('Card to update', '選擇要修改的卡片')}
      <select name="target-${n}">${prior.map(({ index, back }) => `<option value="${index}">#${index + 1} · ${escape(back)}</option>`).join('')}</select></label>`;
    const keep = !prior.length ? '' : choice(name, -1, true, t('Keep current', '保留原答案'), prior.length === 1 ? prior[0].back : t('All answers', '所有答案'));
    return `<fieldset class="answer-conflict"><legend><bdi>${escape(front)}</bdi></legend>${target}<div>${keep}
      ${answers.map((answer, i) => choice(name, i, !prior.length && !i, t('Use CSV', '採用 CSV'), answer)).join('')}</div></fieldset>`;
  }).join('');
  const list = (rows, title) => rows.length ? `<details ${conflicts.length ? '' : 'open'}><summary>${title} · ${cardCount(rows.length)}</summary>
    ${rows.map(([front, back]) => `<p><bdi>${escape(front)}</bdi><bdi>${escape(back)}</bdi></p>`).join('')}</details>` : '';
  $('.preview').innerHTML = `<div class="merge-counts" role="status">${summary}</div>${questions}
    ${list(additions, t('Add', '加入'))}${list(identical, t('Skip identical', '略過相同卡片'))}`;
  $('#panel-title').innerHTML = label;
}

function applyCSV(d, plan, fields) {
  const rows = [...plan.additions];
  let updated = 0;
  plan.conflicts.forEach(({ front, prior, answers }, n) => {
    const choice = Number(fields.get('answer-' + n));
    if (choice < 0) return;
    if (!prior.length) rows.push([front, answers[choice]]);
    else {
      const index = prior.length === 1 ? prior[0].index : Number(fields.get('target-' + n));
      d.cards[index].back = answers[choice];
      updated++;
    }
  });
  add(d, rows);
  return t(`${rows.length} added, ${updated} updated, ${plan.identical.length} identical skipped.`,
    `新增 ${rows.length} 張，修改 ${updated} 張，略過 ${plan.identical.length} 張相同卡片。`);
}

function openCSV(f) {
  openDialog(panel, t('Import CSV', '匯入 CSV'), `<form method="dialog" novalidate>
    <div class="csv-input">
    ${current() && f.name === undefined ? '' : `<label for="csv-name">${t('Deck name', '牌組名稱')}</label><input id="csv-name" required autofocus>`}
    <div class="line csv-files">${filePicker('csv-file', 'csv', t('Choose CSV', '選擇 CSV'))}
      <a href="french.csv" download>${t('Example CSV', 'CSV 範例')}</a></div>
    <label for="csv-source">${t('CSV · question,answer', 'CSV · 題目,答案')}</label>
    <textarea name="source" id="csv-source" rows="5" required spellcheck="false" placeholder="le ciel,${t('the sky', '天空')}"></textarea>
    <label class="checkbox" for="header"><input type="checkbox" name="header" id="header">${t('First row is a header', '第一列是欄位名稱')}</label>
    <div role="alert" id="error"></div><div role="alert" id="draft-notice" hidden></div>
    </div><div class="preview"></div>
    <div class="actions"><button type="button" id="edit-csv" hidden>${t('Edit CSV', '編輯 CSV')}</button>${button('close', t('Cancel', '取消'))}<button type="submit" class="primary">${t('Preview', '預覽')}</button></div>
  </form>`);
  const source = $('#csv-source'), header = $('#header'), picker = $('#csv-file');
  const name = $('#csv-name');
  if (name) {
    name.value = f.name || '';
    name.oninput = () => changed(false);
  }
  const submit = panel.querySelector('[type="submit"]');
  const edit = $('#edit-csv'), cancel = panel.querySelector('form [data-action="close"]');
  let plan = null;
  edit.onclick = () => {
    plan = null;
    $('.preview').replaceChildren();
    $('#panel-title').textContent = t('Import CSV', '匯入 CSV');
    $('.csv-input').hidden = cancel.hidden = false;
    edit.hidden = true;
    submit.textContent = t('Preview', '預覽');
    source.focus();
  };
  source.value = f.source;
  header.checked = f.header;
  function changed(detectHeader) {
    clearError();
    plan = null;
    $('.preview').replaceChildren();
    submit.textContent = t('Preview', '預覽');
    if (detectHeader) header.checked = /^\s*"?(front|question|題目|正面)"?,\s*"?(back|answer|答案|背面)"?\s*(\n|$)/i.test(source.value);
    state.draft = source.value || name?.value ? { kind: 'csv', source: source.value, header: header.checked } : null;
    if (name && state.draft) state.draft.name = name.value;
    save();
  }
  let firstLine = source.value.split('\n', 1)[0];
  source.oninput = () => {
    const next = source.value.split('\n', 1)[0];
    changed(firstLine !== next);
    firstLine = next;
  };
  header.onchange = () => changed(false);
  picker.onchange = async () => {
    const original = source.value;
    const text = await pickFile(picker);
    if (text !== undefined && original === source.value) {
      source.value = text;
      firstLine = source.value.split('\n', 1)[0];
      changed(true);
    }
  };
  panel.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (name && !name.value.trim()) return fieldError(name, t('Name your deck.', '請填寫牌組名稱。'));
    if (plan) {
      if (name) state.selected = state.decks.push(deck(name.value.trim(), state.decks.length % 5)) - 1;
      const result = applyCSV(current(), plan, new FormData(event.currentTarget));
      state.draft = null;
      panel.close();
      update();
      $('#announce').textContent = result;
      return;
    }
    try {
      const parsed = parseCSV(source.value);
      if (header.checked) parsed.shift();
      if (!parsed.length) return fieldError(source, t('Add a question and answer separated by a comma.', '請用半形逗號分隔題目和答案。'));
      plan = Recall.compareCSV(name ? { cards: [] } : current(), parsed);
      previewCSV(plan, name ? escape(name.value.trim()) : deckLabel(state.selected));
      $('.csv-input').hidden = cancel.hidden = true;
      edit.hidden = false;
      submit.textContent = plan.conflicts.length ? t('Apply', '套用') : plan.additions.length ? t('Import', '匯入') : t('Done', '完成');
      panel.scrollTop = 0;
      (panel.querySelector('.answer-conflict input:checked') || submit).focus({ preventScroll: true });
    } catch (error) {
      fieldError(source, t(`Line ${error.message} needs two fields. Check commas, quotes and blank answers.`, `第 ${error.message} 行需要兩欄。請檢查逗號、雙引號和空白欄位。`));
    }
  };
}

function exportFile() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
  link.download = 'Recall-' + day() + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function backup() {
  openDialog(panel, t('Backup', '備份'), `<p>${t('Your decks and review progress are stored in this browser.', '牌組和複習進度儲存在這個瀏覽器。')}</p>
    <div class="options">
      ${state.decks.length ? button('export', t('Export all decks as JSON', '匯出所有牌組為 JSON'), 'download', 'primary') : ''}
      ${filePicker('backup-file', 'json', t('Import JSON backup', '匯入 JSON 備份'))}
    </div><div role="alert" id="error"></div><div id="preview" role="status"></div>
    <p class="links"><a href="https://github.com/susuky/productive-ui/tree/main/docs/apps/recall">${t('Guide &amp; source', '使用說明與原始碼')}</a> · <a href="https://github.com/susuky/productive-ui/blob/main/LICENSE">${t('MIT license', 'MIT 授權')}</a></p>`);
  const input = $('#backup-file');
  input.onchange = async () => {
    clearError();
    $('#preview').replaceChildren();
    const text = await pickFile(input);
    if (text === undefined) return;
    let incoming;
    try {
      incoming = read(text);
    } catch {
      return fieldError(input, t('Choose a JSON backup exported from Recall.', '請選擇從 Recall 匯出的 JSON 備份檔。'));
    }
    const n = incoming.decks.length;
    const count = incoming.decks.reduce((total, d) => total + d.cards.length, 0);
    const summary = t(`${n} ${n === 1 ? 'deck' : 'decks'} · ${cardCount(count)}`, `${n} 副牌組 · ${cardCount(count)}`);
    const preview = $('#preview');
    preview.innerHTML = `<strong>${summary}</strong>
      <p>${state.decks.length ? t('Each deck will be added as a separate copy.', '每副牌組都會加入為獨立副本。') : ''}</p>
      <div class="actions">${button('close', t('Cancel', '取消'))}${button('import', t('Import', '匯入'), '', 'primary')}</div>`;
    preview.querySelector('.primary').onclick = () => {
      if (state.decks.length) {
        if (n) state.selected = state.decks.length + incoming.selected;
        state.decks = state.decks.concat(incoming.decks);
        state.draft = incoming.draft;
      } else state = incoming;
      state.decks.forEach(dueToday);
      panel.close();
      update();
      resumeDraft();
    };
  };
}

function resumeDraft() {
  if (state.draft?.kind === 'csv') openCSV(state.draft);
  else if (state.draft) openEditor(state.draft);
}
resumeDraft();
if (pending) save();

document.addEventListener('keydown', event => {
  if (event.isComposing || event.repeat || event.altKey || event.shiftKey || event.defaultPrevented) return;
  if (panel.open || library.open || confirmation.open) {
    if (event.target.matches('textarea') && (event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      event.target.form.requestSubmit();
    }
    return;
  }
  if (event.ctrlKey || event.metaKey) {
    if (event.key === 'z' && current()?.undo) {
      event.preventDefault();
      $('[data-action="undo"]').click();
    }
    return;
  }
  if (event.key === ' ' && !event.target.closest('button, a')) {
    const reveal = $('.question');
    if (reveal) { event.preventDefault(); reveal.click(); }
  } else if (current()?.revealed && ['1', '2'].includes(event.key)) {
    $(event.key === '1' ? '[data-action="again"]' : '[data-action="known"]').click();
  }
});
