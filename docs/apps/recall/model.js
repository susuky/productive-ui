// Card positions stay in author order. Each deck has its own review queue.
const Recall = (() => {
  const key = 'recall.workspace.v1';
  const intervals = [1, 3, 7, 14, 30, 60];

  function day(ahead = 0) {
    const d = new Date();
    d.setDate(d.getDate() + ahead);
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  }

  function deck(name, color, pairs = []) {
    const d = { name, color, cards: [], queue: [], revealed: false, undo: null };
    add(d, pairs);
    return d;
  }

  function add(d, pairs) {
    for (const [front, back] of pairs) {
      d.queue.push(d.cards.length);
      d.cards.push({ front, back, due: '', level: 0, reviewed: '' });
    }
  }

  function compareCSV(deck, rows) {
    const key = value => value.trim().normalize('NFC');
    const existing = new Map(), incoming = new Map();
    const identical = [], additions = [], conflicts = [];
    deck.cards.forEach(({ front, back }, index) => {
      const k = key(front);
      if (!existing.has(k)) existing.set(k, []);
      existing.get(k).push({ back, index });
    });
    for (const [front, back] of rows) {
      const k = key(front), prior = existing.get(k) || [];
      if (!incoming.has(k)) incoming.set(k, { front, prior, answers: [] });
      const { answers } = incoming.get(k);
      if (prior.some(c => key(c.back) === key(back)) || answers.some(a => key(a) === key(back))) {
        identical.push([front, back]);
      } else answers.push(back);
    }
    for (const row of incoming.values()) {
      if (!row.answers.length) continue;
      if (row.prior.length || row.answers.length > 1) conflicts.push(row);
      else additions.push([row.front, row.answers[0]]);
    }
    return { additions, identical, conflicts };
  }

  function dueToday(d) {
    const today = day();
    const queued = new Set(d.queue);
    d.cards.forEach(({ due }, i) => {
      if (due <= today && !queued.has(i)) d.queue.push(i);
    });
  }

  function grade(d, remembered) {
    const index = d.queue.shift();
    const c = d.cards[index];
    const { due, level, reviewed } = c;
    d.undo = { index, due, level, reviewed };
    if (remembered) {
      c.reviewed = day();
      c.due = day(intervals[level]);
      c.level = Math.min(level + 1, intervals.length - 1);
    } else {
      c.level = 0;
      d.queue.push(index);
    }
    d.revealed = false;
  }

  function undo(d) {
    const { index, due, level, reviewed } = d.undo;
    Object.assign(d.cards[index], { due, level, reviewed });
    d.queue = [index, ...d.queue.filter(i => i !== index)];
    d.revealed = true;
    d.undo = null;
  }

  function remove(d, index) {
    if (index === d.queue[0]) d.revealed = false;
    d.cards.splice(index, 1);
    d.queue = d.queue.filter(i => i !== index).map(i => i > index ? i - 1 : i);
    if (d.undo?.index === index) d.undo = null;
    else if (d.undo?.index > index) d.undo.index--;
  }

  function parseCSV(text) {
    const rows = [];
    let fields = [], field = '', quoted = false, ended = false, line = 1, start = 1;
    const invalid = () => { throw new Error(String(start)); };
    const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n') + '\n';
    for (let i = 0; i < source.length; i++) {
      const char = source[i];
      if (quoted) {
        if (char === '"') {
          if (source[i + 1] === '"') { field += '"'; i++; }
          else { quoted = false; ended = true; }
        } else {
          field += char;
          if (char === '\n') line++;
        }
      } else if (char === ',' || char === '\n') {
        if (char === ',' || fields.length || field.trim() || ended) fields.push(field);
        field = '';
        ended = false;
        if (char === '\n') {
          if (fields.length) {
            if (fields.length !== 2 || !fields.every(v => v.trim())) invalid();
            rows.push(fields);
            fields = [];
          }
          start = ++line;
        }
      } else if (ended) invalid();
      else if (char === '"') {
        if (field) invalid();
        quoted = true;
      } else field += char;
    }
    if (quoted) invalid();
    return rows;
  }

  // Validate the whole file before the user confirms an import.
  function read(text) {
    const data = JSON.parse(text);
    const string = v => typeof v === 'string';
    const filled = v => string(v) && v.trim();
    const index = (i, list) => Number.isInteger(i) && i >= 0 && i < list.length;
    const date = v => v === '' || (string(v) && /^\d{4}-\d\d-\d\d$/.test(v)
      && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().startsWith(v));
    const schedule = c => index(c.level, intervals) && date(c.due) && date(c.reviewed);
    const validDeck = d => filled(d.name) && Number.isInteger(d.color) && d.color >= 0 && d.color < 5
      && Array.isArray(d.cards) && d.cards.every(c => filled(c.front) && filled(c.back) && schedule(c))
      && Array.isArray(d.queue) && d.queue.every(i => index(i, d.cards))
      && new Set(d.queue).size === d.queue.length && typeof d.revealed === 'boolean'
      && (!d.revealed || d.queue.length) && (d.undo === null || (index(d.undo.index, d.cards) && schedule(d.undo)));
    const validDraft = f => {
      if (f === null) return true;
      if (f.kind === 'new') return string(f.name);
      if (f.kind === 'csv') return string(f.source) && typeof f.header === 'boolean'
        && (f.name === undefined ? data.decks.length > 0 : string(f.name));
      const d = data.decks[data.selected];
      if (!d) return false;
      if (f.kind === 'rename') return string(f.name);
      return f.kind === 'card' && (f.index === null || index(f.index, d.cards)) && string(f.front) && string(f.back);
    };
    if (data.app !== 'Recall' || data.version !== 1 || !['en', 'zh-Hant'].includes(data.locale)
        || !Array.isArray(data.decks) || !data.decks.every(validDeck)
        || (data.decks.length ? !index(data.selected, data.decks) : data.selected !== null)
        || !validDraft(data.draft)) throw new Error('Invalid Recall backup');
    return data;
  }

  return { key, intervals, day, deck, add, dueToday, grade, undo, remove, parseCSV, compareCSV, read };
})();
