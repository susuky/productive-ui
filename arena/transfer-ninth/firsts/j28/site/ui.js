import {esc,fmt,meters} from './warp.js'
const icons={
 folder:'M3 19V5h7l2 3h9v11z',
 down:'m6 9 6 6 6-6', up:'m6 15 6-6 6 6',
 undo:'m9 4-6 6 6 6M4 10h10c5 0 7 3 7 9',
 redo:'m15 4 6 6-6 6m5-6H10c-5 0-7 3-7 9',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1',
 pencil:'m5 14 11-11 5 5-11 11-7 2zM14 5l5 5',
 stripes:'M3 4v16M7 4v16M12 4v16M15 4v16M21 4v16',
 tune:'M3 6h9m4 0h5M3 12h3m4 0h11M3 18h11m4 0h3M12 4v4M10 10v4M14 16v4',
 plus:'M5 12h14M12 5v14', minus:'M5 12h14',
 close:'M5 5l14 14M19 5 5 19', check:'m4 12 5 5 11-11',
 more:'M4 12h.1m7.9 0h.1m7.9 0h.1',
 copy:'M8 8h12v13H8zM4 16V4h12',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 import:'M12 17V5m5 5-5-5-5 5M4 15v5h16v-5',
 warn:'M12 3 2 21h20zM12 10v4m0 3v.3'
}
export const icon=k=>`<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='more'?3.5:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`
export const pad=x=>String(x).padStart(2,'0')
export const chip=y=>`<span aria-hidden="true" class="chip" style="--thread:${y.hex}"></span>`
export const lot=y=>`${chip(y)}<span class="lot"><b>${y.shade}</b><small>${y.code}</small></span>`
export const deficit=m=>m.short.length?`<span class="alert">${icon('warn')}${m.short.length===1?m.short[0].code+' · '+meters(-m.short[0].left)+' m short':m.short.length+' yarns short'}</span>`:`<span class="ok">${icon('check')}In stock</span>`
export const metrics=(m,p,sheet=false)=>[
 ['Width',fmt(m.width),'cm'],['Ends',m.ends,''],['Per end',meters(m.cm),'m'],
 ['Total yarn',meters(m.total),'m'],...(sheet?[['Sett',p.endsPerCm,'ends/cm']]:[])
].map(([label,n,u])=>`<div><dt>${label}</dt><dd>${n} <small>${u}</small></dd></div>`).join('')
export const inventory=(m,print=false)=>`
<div class="stockhead"><h2 id="${print?'pullTitle':'stockTitle'}">${print?'Yarn to pull':'Yarn stock'}</h2>${deficit(m)}</div>
<table class="stocktable"><thead><tr><th scope="col">Yarn</th><th scope="col">Ends</th><th scope="col">Pull (m)</th><th scope="col">Stock (m)</th><th scope="col">Balance (m)</th></tr></thead>
<tbody>${m.yarns.map(y=>`<tr><th scope="row"><div>${lot(y)}</div></th><td>${y.ends}</td><td><strong>${meters(y.pull)}</strong></td><td>${meters(y.stock)}</td><td class="${y.left<0?'short':'positive'}">${meters(Math.abs(y.left))} ${y.left<0?'short':'left'}</td></tr>`).join('')}</tbody></table>`
export function sheet(p,m,cones){
 let pos=0
 return `<div class="mast"><img src="mark.svg" width="26" alt="">Reed Room <span>Winding sheet</span></div>
 <h2>${esc(p.name)}</h2>
 <dl class="summary">${metrics(m,p,true)}</dl>
 <p>${p.pieces} × ${p.clothCm} cm cloth · ${p.takeUpPct}% take-up · ${p.gapCm} cm gaps · ${p.loomCm} cm loom waste</p>
 <div class="order"><h2>Wind left to right</h2><strong>${p.repeat} × ${m.unit} ends</strong></div>
 <p>Wind the entire sequence ${p.repeat} ${p.repeat===1?'time':'times'}. Each row is one stripe.</p>
 <table class="orderTable"><thead><tr><th scope="col">No.</th><th scope="col">Yarn</th><th scope="col">Ends</th><th scope="col">In repeat</th></tr></thead><tbody>${p.stripes.map(({yarn,ends},i)=>{
 const begin=pos+1;pos+=ends
 return `<tr><td>${pad(i+1)}</td><th scope="row"><div>${lot(cones.get(yarn))}</div></th><td><strong>${ends}</strong></td><td>${begin}–${pos}</td></tr>`}).join('')}</tbody></table>
 ${inventory(m,true)}`
}
