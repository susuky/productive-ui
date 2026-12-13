const paths = {
  undo:'M8 4 3 9l5 5 M3 9h11a6 6 0 0 1 0 12h-3',
  redo:'M16 4l5 5-5 5 M21 9H10a6 6 0 0 0 0 12h3',
  folder:'M3 18V6a2 2 0 0 1 2-2h5l2.4 3H19a2 2 0 0 1 2 2v1M3 19l2.6-8H22l-2.5 8a1 1 0 0 1-1 .8H4a1 1 0 0 1-1-1Z',
  save:'M4 4h13l3.5 3.5V20h-17V4M8 4v5h8V4M8 20v-6h8v6',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  upload:'M12 15V3m-5 5 5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  down:'m6 9 6 6 6-6',
  plus:'M5 12h14M12 5v14',
  close:'M5 5l14 14M19 5 5 19',
  pen:'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4',
  sample:'M8 3h8m-6 0v7l-6 9a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2l-6-9V3m-6.5 11h9',
  ok:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9Zm-13 0 3 3 5-6',
  minus:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9ZM8 12h8',
  inspect:'M3 14h8V5m0 9 9-9M3 3v18h18'
}
export const icon=k=>'<svg class="icon '+k+'" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
export const $=s=>document.querySelector(s)
export const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const num=(n,d=4)=>{
  if(n===null||n===undefined||!Number.isFinite(n))return '—'
  if(n!==0 && (Math.abs(n)<10**-d || Math.abs(n)>=1e6))return n.toExponential(3).replace('e+','e')
  return n.toFixed(d)
}
export const short=n=>n===0?'0':Math.abs(n)<.0001||Math.abs(n)>=1e6?num(n):String(+n.toPrecision(6))
export const sig=n=>n===null||n===undefined?'—':(n>0?'+':'')+num(n)
export function residual(f,r,i) {
  const e=f.residuals?.[i]
  if(e==null) return null
  return Math.abs(e)<Number.EPSILON*8*Math.max(Math.abs(+r.response),Math.abs(f.my))?0:e
}
