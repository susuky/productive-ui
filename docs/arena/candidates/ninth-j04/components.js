import {metres, size} from './warp.js';
export const $ = selector => document.querySelector(selector);
export const $$ = selector => [...document.querySelectorAll(selector)];
export const escape = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const strokes = {
  folder:'M2 18V6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
  down:'m6 9 6 6 6-6',
  check:'m5 12 4 4L19 6',
  undo:'M8 4 3 9l5 5M4 9h10a6 6 0 0 1 0 12h-3',
  redo:'m16 4 5 5-5 5M20 9H10a6 6 0 0 0 0 12h3',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
  upload:'M12 15V3M7 8l5-5 5 5M3 15v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5',
  print:'M6 8V3h12v5M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6zM17 11h1',
  edit:'m4 15-1 6 6-1L21 8l-5-5L4 15ZM13 6l5 5',
  settings:'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M12 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14',
  back:'M20 12H4m7-7-7 7 7 7',
  close:'M5 5l14 14M5 19 19 5',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3',
  upArrow:'M12 21V3m-7 7 7-7 7 7',
  downArrow:'M12 3v18m-7-7 7 7 7-7',
  delete:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4 0v7',
  warning:'M12 3 2 20h20L12 3Zm0 6v5m0 3v.1',
  more:'M4 12a.7.7 0 1 0 1.4 0 .7.7 0 1 0-1.4 0M11.3 12a.7.7 0 1 0 1.4 0 .7.7 0 1 0-1.4 0M18.6 12a.7.7 0 1 0 1.4 0 .7.7 0 1 0-1.4 0'
};
export const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;
export const swatch = yarn => `<span class="swatch" style="--yarn:${yarn.hex}"></span>`;
export const label = yarn => `${swatch(yarn)}<span class="identity">${yarn.shade} <span class="code">${yarn.code}</span></span>`;

export function ledgerRow(yarn) {
  const short = yarn.balance < 0;
  return `<tr>
    <th scope="row"><div class="yarn">${label(yarn)}</div></th><td>${yarn.ends}</td>
    <td>${metres(yarn.need)}</td><td>${metres(yarn.cm)}</td>
    <td class="${short?'danger':''}">${short?'−':''}${metres(Math.abs(yarn.balance))}</td>
  </tr>`;
}
export function metrics(result, card) {
  const wide = [size(result.width),result.total,result.length,card.endsPerCm].some(v=>String(v).length>5) || result.total>9999;
  return [
    ['Width',size(result.width),'cm'],
    ['Total ends', result.total, ''],
    ['Per end', result.length,'cm'],
    ['Sett', card.endsPerCm,'ends/cm']
  ].map(([name,amount,unit])=>`<div class="${wide?'extended':''}"><dt>${name}</dt><dd>${amount} <small>${unit}</small></dd></div>`).join('');
}
export function shortage(result) {
  const list = result.short;
  return list.length ? icon('warning') + ' ' + list.map(y=>y.code+' short '+metres(-y.balance)+' m').join(' · ') : icon('check') + ' In stock';
}

export function windingSheet(card, result, yarns) {
  let first = 1;
  const rows = card.stripes.map(({ends,yarn},i) => {
    const start = first;
    first += ends;
    return `<tr><td>${i+1}</td><th scope="row"><div class="yarn">${label(yarns[yarn])}</div></th><td>${ends}</td><td>${start}–${first-1}</td></tr>`;
  }).join('');
  return `<div class="paper-title"><div><div class="eyebrow">Reed Room / Winding sheet</div><h1>${escape(card.name)}</h1></div><img src="reed.svg" alt="" width="40" height="40"></div>
    <dl>${metrics(result,card)}</dl>
    <p>${card.pieces} × ${card.clothCm} cm cloth · ${card.takeUpPct}% take-up · ${card.gapCm} cm gap · ${card.loomCm} cm loom allowance</p>
    <h2>Winding order</h2>
    <p>Wind from left to right. Work the full sequence <strong>${card.repeat} ${card.repeat===1?'time':'times'}</strong> for ${result.per} × ${card.repeat} = ${result.total} ends.</p>
    <table><thead><tr><th>#</th><th>Yarn</th><th>Ends</th><th>Position</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="tally">Repeats wound ${card.repeat<=24 ? Array.from({length:card.repeat},(_,i)=>'<span>□ '+(i+1)+'</span>').join('') : ' ______ / '+card.repeat}</div>
    <h2>Yarn to pull</h2>
    <div class="stock-note ${result.short.length?'danger':'ok'}">${shortage(result)}</div>
    <table><thead>${$('#stock thead').innerHTML}</thead><tbody>${result.stock.map(ledgerRow).join('')}</tbody></table>
    <p class="foot">Total yarn · ${metres(result.total*result.length)} m</p>`;
}

