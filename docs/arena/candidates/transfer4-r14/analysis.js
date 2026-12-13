'use strict';
const columns = {
  standards: ['id', 'label', 'concentration', 'response', 'included'],
  unknowns: ['id', 'label', 'response']
};
const groupName = {standards: '標準品', unknowns: '未知樣本'};
const fail = message => { throw new Error(message); };
const decimal = value => {
  const v = String(value).trim();
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v) && Number.isFinite(Number(v));
};

// Keep newlines inside quoted fields, including the original CR/LF sequence.
function parseCSV(source) {
  const text = source.replace(/^\uFEFF/,'');
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  function endField() {
    row.push(field);
    field = '';
    closed = false;
  }
  function endRow() {
    if (row.length || field || closed) {
      endField();
      rows.push(row);
      row = [];
    }
  }
  for (let i=0; i<text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i+1] === '"') { field += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (c === ',') endField();
    else if (c === '\r' || c === '\n') {
      if (c === '\r' && text[i+1] === '\n') i++;
      endRow();
    } else if (closed) fail('CSV 引號後多了字元，請檢查第 ' + (rows.length+1) + ' 筆。');
    else if (c === '"') {
      if (field) fail('CSV 引號格式有誤，請檢查第 ' + (rows.length+1) + ' 筆。');
      quoted = true;
    } else field += c;
  }
  if (quoted) fail('CSV 最後一組引號尚未閉合。');
  endRow();
  if (!rows.length) fail('CSV 是空的，請選擇含欄位名稱的量測檔。');
  return rows;
}

function validateRows(rows, group) {
  if (!Array.isArray(rows)) fail('檔案缺少' + groupName[group] + '資料。');
  const seen = new Set();
  return rows.map((row, index) => {
    const prefix = groupName[group] + '第 ' + (index+1) + ' 筆';
    if (!row || typeof row.id !== 'string' || !row.id.trim()) fail(prefix + '缺少 ID。');
    if (seen.has(row.id)) fail('重複的 ID「' + row.id + '」，請為每筆' + groupName[group] + '指定唯一 ID。');
    seen.add(row.id);
    if (typeof row.label !== 'string') fail(prefix + '的標籤格式有誤。');
    const readNumber = (value, key) => {
      if (!['string','number'].includes(typeof value) || !decimal(value)) fail(prefix + '「' + row.id + '」的 ' + key + ' 需要有效數值。');
      return String(value).trim();
    };
    const obj = {
      id: row.id, label: row.label, response: readNumber(row.response, 'response'),
      original: readNumber(row.original ?? row.response, 'response')
    };
    if (group === 'standards') {
      obj.concentration = readNumber(row.concentration, 'concentration');
      const included = String(row.included).trim().toLowerCase();
      if (!['true','false'].includes(included)) fail(prefix + '的 included 請填 true 或 false。');
      obj.included = included === 'true';
    }
    return obj;
  });
}

function importCSV(source, target) {
  const rows = parseCSV(source);
  const header = rows.shift().map(c=>c.trim().toLowerCase());
  const group = Object.keys(columns).find(k=>columns[k].length === header.length && columns[k].every(col=>header.includes(col)));
  if (target && target !== group) fail(groupName[target] + ' CSV 的欄位應為 ' + columns[target].join(',') + '。');
  if (!group) fail('請選擇標準品或未知樣本的 CSV 量測檔。');
  const mapped = rows.map((row,index)=>{
    if (row.length !== header.length) fail('第 ' + (index+1) + ' 筆有 ' + row.length + ' 欄，應有 ' + header.length + ' 欄。');
    return Object.fromEntries(header.map((key,i)=>[key,row[i]]));
  });
  return {group, rows:validateRows(mapped,group)};
}

function fresh(demo = false) {
  return {
    version:1, showUnknowns:true, name:demo ? '示範分析' : '未命名分析',
    standards:demo ? importCSV(demoCSV[0],'standards').rows : [],
    unknowns:demo ? importCSV(demoCSV[1],'unknowns').rows : []
  };
}
function readWork(data) {
  if (data?.version !== 1 || typeof data.name !== 'string') fail('請選擇由「儲存工作檔」下載的完整 JSON 檔。');
  return {
    version:1, showUnknowns:data.showUnknowns!==false, name:data.name,
    standards:validateRows(data.standards,'standards'), unknowns:validateRows(data.unknowns,'unknowns')
  };
}

// Ordinary least squares in centered coordinates with a free intercept.
function calculate(state) {
  const included = state.standards.filter(r=>r.included);
  const n = included.length;
  const invalid = message => ({n, valid:false, invertible:false, message, residuals:[], results:[]});
  if (n < 2) return invalid(state.standards.length ? '至少勾選兩筆不同濃度的標準品，才能擬合曲線。' : '匯入標準品 CSV，開始擬合校正曲線。');
  const x0 = +included[0].concentration;
  const y0 = +included[0].response;
  const mx = x0 + included.reduce((sum,r)=>sum+(+r.concentration-x0),0)/n;
  const my = y0 + included.reduce((sum,r)=>sum+(+r.response-y0),0)/n;
  let xx = 0, xy = 0, yy = 0;
  for (const r of included) {
    const dx = +r.concentration-mx, dy = +r.response-my;
    xx += dx*dx; xy += dx*dy; yy += dy*dy;
  }
  if (!xx) return invalid('已納入的標準品濃度相同，請再納入其他濃度。');
  const slope = xy / xx;
  const intercept = my - slope * mx;
  if (![slope,intercept].every(Number.isFinite)) return invalid('數值超出計算範圍，請檢查量測檔。');
  const line = x => my + (x-mx)*slope;
  const residuals = state.standards.map(r=>r.included ? +r.response-line(+r.concentration) : null);
  const ssr = residuals.reduce((sum,d)=>sum+(d??0)**2,0);
  const rsq = yy === 0 ? null : 1-ssr/yy;
  const rmse = Math.sqrt(ssr/n);
  const invertible = slope !== 0;
  const results = invertible ? state.unknowns.map(r=>mx+(+r.response-my)/slope) : [];
  const message = invertible ? '' : '擬合斜率為零，無法推算濃度。請檢查納入的標準品響應。';
  return {n,valid:true,invertible,message,slope,intercept,line,residuals,rsq,rmse,results};
}

function csvField(value) {
  const s = String(value);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g,'""') + '"' : s;
}
function resultNumber(value) {
  if (Math.abs(value)<1e-6 && value!==0) return value.toExponential(12);
  if (Math.abs(value)>=1e21) return value.toExponential(14);
  return value.toFixed(12).replace(/(\.\d{6}\d*?)0+$/,'$1');
}
function exportCSV(state, analysis, results) {
  const fields = results ? [...columns.unknowns,'concentration'] : columns.standards;
  const rows = results ? state.unknowns : state.standards;
  return [fields.join(','), ...rows.map((row,i)=>fields.map(k=>
    csvField(results && k==='concentration' ? resultNumber(analysis.results[i]) : row[k])
  ).join(','))].join('\r\n') + '\r\n';
}
