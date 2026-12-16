// Keep the original records. The editor addresses cells by row and column index.
export function parseSheet(text) {
  const records = [];
  const bom = text.startsWith('\uFEFF');
  let pos = bom ? 1 : 0;
  const error = reason => new Error('CSV record ' + (records.length + 1) + ' ' + reason);
  while (pos < text.length) {
    const row = [];
    while (true) {
      let field = '';
      if (text[pos] === '"') {
        pos++;
        while (true) {
          const end = text.indexOf('"', pos);
          if (end < 0) throw error('has an unclosed quote.');
          field += text.slice(pos, end);
          pos = end + 1;
          if (text[pos] !== '"') break;
          field += '"';
          pos++;
        }
        if (pos < text.length && !',\r\n'.includes(text[pos])) throw error('has text after a closing quote.');
      } else {
        const start = pos;
        while (pos < text.length && !',\r\n'.includes(text[pos])) {
          if (text[pos] === '"') throw error('has a quote inside an unquoted field.');
          pos++;
        }
        field = text.slice(start, pos);
      }
      row.push(field);
      if (text[pos] !== ',') break;
      pos++;
    }
    if (text[pos] === '\r') pos++;
    if (text[pos] === '\n') pos++;
    if (row.length === 1 && !row[0]) continue;
    if (records.length && row.length !== records[0].length) {
      throw error('has ' + row.length + ' fields. Expected ' + records[0].length + '.');
    }
    records.push(row);
  }

  if (records.length < 2) throw new Error('Include a header and at least one input in the CSV.');
  const columns = {};
  const names = records[0].map(name => name.trim().toLowerCase());
  for (const name of ['Stage', 'Artist', 'Set', 'Channel', 'Source', 'Mic', 'Stand']) {
    const index = names.indexOf(name.toLowerCase());
    if (index < 0) throw new Error('Add the missing ' + name + ' column.');
    if (index !== names.lastIndexOf(name.toLowerCase())) throw new Error('Keep only one ' + name + ' column.');
    columns[name] = index;
  }
  const groups = new Map();
  for (let i = 1; i < records.length; i++) {
    const row = records[i];
    if (!row[columns.Channel].trim()) throw new Error('Enter a channel for CSV record ' + (i + 1) + '.');
    const key = JSON.stringify([row[columns.Stage], row[columns.Artist], row[columns.Set]]);
    if (!groups.has(key)) groups.set(key, {ids: [], undo: [], redo: [], selected: [], target: ''});
    groups.get(key).ids.push(i);
  }
  return {records, columns, bom, sets: [...groups.values()], active: 0};
}

export function writeSheet({records, bom}) {
  const quote = cell => /[",\r\n]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell;
  return (bom ? '\uFEFF' : '') + records.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
}
