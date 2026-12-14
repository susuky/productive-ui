const lines = {
  undo:"M9 5 3 11l6 6M3 11h10c6 0 8 4 8 9",
  redo:"M15 5l6 6-6 6m6-6H11c-6 0-8 4-8 9",
  edit:"M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4",
  folder:"M2 18V6a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z",
  download:"M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5",
  sheet:"M3 4h18v16H3zM3 9h18M3 14h18M9 4v16",
  search:"M17 10.5a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0zm-2 4.5 6 6",
  check:"M4 12l5 5L20 6", x:"M5 5l14 14M5 19 19 5",v:"M6 9l6 6 6-6",
  up:"M5 12l7-7 7 7M12 5v15",down:"M5 12l7 7 7-7M12 19V4",
  arrow:"M4 12h16m-6-6 6 6-6 6", action:"M4 5v10h16m-5-5 5 5-5 5",
  note:"M4 3h16v12l-6 6H4zM14 21v-6h6M8 8h8M8 12h4",
  play:"M6 4.8Q6 3 8 4l12 7q2 1 0 2L8 20q-2 1-2-.8z",
  LX:"M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  SND:"M2 10v4m4-8v12m4-16v20m4-15v10m4-13v16m4-10v4",
  FLY:"M3 4h18M6 4v6m12-6v6M3 10h18v4H3zm9 4v8m-4-4 4 4 4-4"
};
export function icon(name) {
  return `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="${name==='play'?'currentColor':'none'}" stroke-linejoin="round" stroke-linecap="round"><path d="${lines[name]||lines.play}"/></svg>`;
}

// Stage equipment drawn in each department's cue color.
const louver = Array.from({length:7},(_,i)=>`<path d="M${125+i*5} 31v12"/>`).join('');
const art = {
  LX:`<defs>
        <linearGradient id="beam" x1="1" y1="0" x2="0" y2=".86"><stop stop-color="currentColor" stop-opacity=".58"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>
      </defs>
      <path stroke="none" fill="url(#beam)" d="M108 46 6 95l91 49 34-75Z"/>
      <path opacity=".24" d="m106 46-79 38m105-15-29 63"/>
      <path d="M152 1h15v13h-15zM159 14v32M139 27h39v22q0 9-10 9h-18q-11 0-11-9z"/>
      <g transform="rotate(-39 154 47)">
        <path fill="#272821" d="M121 26h57l9 7v27l-10 7h-56zM113 31h8v31h-8zM103 28h10v37h-10z"/>
        <path d="M103 28 85 17v8l18 11m0 29L85 76v-8l18-11M128 60h12m28-26h10m-10 8h10"/>
        ${louver}
        <circle cx="158" cy="49" r="5" fill="#191b1d"/><path d="M163 49h13"/>
        <path d="M188 42q18 2 9 20t-3 23" opacity=".6"/>
      </g>
      <path d="M157 45V13" stroke-width="4"/><circle cx="157" cy="46" r="5" fill="#191b1d"/>
      <ellipse cx="62" cy="129" rx="52" ry="6" fill="currentColor" opacity=".14"/>`,
  SND:Array.from({length:41},(_,i)=>{
    const h=2+Math.round(Math.abs(Math.sin(i*.55))*Math.sin(i/12.74)*(36+20*Math.sin(i*.16)));
    return `<path opacity="${.32+h/100}" stroke-width="2.8" d="M${i*5+6} ${74-h}v${h*2}"/>`;
  }).join(''),
  FLY:`<path d="M22 6H200M34 6v48m153-48v48M75 6v48m71-48v48M19 54h185v8H19z"/>
    <path fill="currentColor" fill-opacity=".08" d="M26 62h171v67q-8 7-17 0t-17 0-17 0-17 0-17 0-17 0-17 0-17 0-17 0-18 0z"/>
    ${Array.from({length:9},(_,i)=>`<path opacity=".56" d="M${43+i*17} 129v-${44+i%3*9}"/>`).join('')}
    <path d="M111 47V14m-9 10 9-10 9 10"/>`
};
export function drawing(type) {
  return `<svg class="art" viewBox="0 0 220 145" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${art[type]||''}</svg>`;
}
