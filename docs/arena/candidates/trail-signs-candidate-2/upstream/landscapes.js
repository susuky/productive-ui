// Small cut-paper scenes for the four fixed stops, in trail order.
const landscapes = (() => {
  const reeds = (x, y, scale = 1) => `
    <g transform="translate(${x} ${y}) scale(${scale} ${Math.abs(scale)})" fill="var(--deep)">
      <path d="M0 0Q-3-30-16-46Q1-34 3-7Q6-50 21-66Q9-41 6-8Q15-32 29-38Q12-24 8 0M-6 0Q-11-17-24-27Q-7-20 0 0Z"/>
      <path d="M1 0Q0-33-5-62M7 0Q11-31 20-45" stroke="var(--deep)" stroke-width="1.7" fill="none"/>
      <path d="M-5-60l-2-15m27 31 4-12" stroke="var(--deep)" stroke-width="5" stroke-linecap="round"/>
    </g>`;
  const birds = `<path d="M87 30q8-3 15 2 4-8 13-9-9 4-12 13-7-5-16-6m30-15q6-2 11 2 4-6 10-6-7 3-9 9-6-4-12-5" fill="var(--deep)"/>`;
  const scenes = [
    `<g fill="var(--deep)">
      <path d="M0 84q45-16 89 4t39 22H0zM211 96q48-25 83-15t79 29H200z"/>
      ${reeds(8,92,.74)}${reeds(40,93,1.08)}${reeds(71,97,-.7)}${reeds(100,103,.48)}
      ${reeds(235,99,.72)}${reeds(277,91,-1.05)}${reeds(294,87,.58)}
      <path d="M163 44q5-7 12-1 2 3 0 6l-5 6q-6 8 3 13c9 5 18-1 32 11l-13-1 9 5-23-2q-13 0-15-10-2-7 4-14l4-5q3-5-1-6l-26 2Z"/>
      <path d="M174 79l-3 14m11-14 5 14" fill="none" stroke="var(--deep)" stroke-width="2"/>
      <path d="M158 93h43l-6 2h-31z"/>${birds}
    </g>`,
    `<path fill="var(--deep)" d="M0 76q63-3 80-20L62 78q74 1 110-7l85-13q-46 15-84 21l-70 13Q69 92 0 110Z"/>
    ${reeds(5,102,.75)}${reeds(37,98,-.42)}${reeds(279,113,-.62)}
    <path d="M142 68l-5 10m18-11-4 9" stroke="#a44d1c" stroke-width="4"/>
    <path fill="var(--deep)" d="M87 78l24-21q12-18 33-27l-9-6 8 1-5-6 8 2q19-23 45 0l42 7-43 4q-5 8-12 10-3 26-27 29l-29-4-21 16 2-9Z"/>
    <path fill="#f4ab4e" d="M149 66q16-9 15-27l16-8q4 8-3 18-6 17-28 17"/>
    <path fill="#fcf4dc" d="M153 35q12 4 19-3l11-1-8 8-13 5Z"/>
    <path fill="#499296" d="M105 69q19-32 46-33 18 3 1 13l-24 13Z"/>
    <path fill="#8ac1bc" d="M148 24q13-19 37-3-20-4-37 3M117 59l29-17-13 11Z"/>
    <circle cx="177" cy="24" r="3" fill="white"/><circle cx="178" cy="24" r="1.8" fill="#153439"/>
    <path d="M218 89h43l-8 2h-38m8 8h-24l6-2h20" fill="var(--deep)"/>`,
    `<g fill="var(--deep)">
      <path d="M39 76q15-10 31-8c30 3 41-26 78-17q16 4 28-7c15-18 43-15 51-4l6 8q16 2 8 14c-7 11-28 3-36 13Z"/>
      <ellipse cx="183" cy="41" rx="8" ry="8"/><circle cx="185" cy="41" r="4" fill="var(--mid)"/>
      <path fill="#f6d9ab" d="M174 58q25 2 37-6t31 2q5 11-18 13l-18 8h-19Z"/>
      <ellipse cx="236" cy="51" rx="7" ry="4"/>
      <circle cx="213" cy="44" r="3.2" fill="#fff9ec"/><circle cx="214" cy="44" r="2" fill="#261907"/>
      <path stroke="var(--deep)" stroke-width="1.2" fill="none" d="M226 56l-20 3m21 0-18 6m26-10q-1 6-9 6m15-6 10 3m-11-1 10 5"/>
      <path fill="var(--paper)" d="M104 63q18-11 36-7-12 0-36 7"/>
      <path d="M24 74h213l-14 3H35zm44 10h65l-7 2H61zm64 11h44l-7 2h-42zm74-12h62l-8 2h-57z"/>
    </g>${reeds(13,92,.75)}${reeds(289,98,-.46)}${birds}`,
    `<path d="M44 90q-9-10 37-13l41 2q45-16 128 2l-37 5 55 4q-12 13-122 9Q51 99 44 90Z" fill="var(--mid)"/>
    <path d="M71 85q34-6 82-4t73 6l-41 2 16 6-90-1q-49-1-40-9Z" fill="var(--deep)"/>
    <path d="M109 80q-19-29 9-29 6 0 13 5l6-8q-9-19 7-22 14-5 19 10l16-1q8-20 23-10 11 8 5 20c19 18-6 28-19 33l12-2 16 10-16-2-2 6-8-8-13 5-6-4-35 2-18-4-20 3Z" fill="var(--deep)"/>
    <path d="M146 59q27 11 60-3-11 21-36 23l-5-12-5 15-9-4Z" fill="#f3d892"/>
    <path d="M108 65q4-22 22-4l8 11-17-10-9 17Zm32 1 7 12 7 1-1 5-21-3z" fill="var(--mid)"/>
    <g fill="#ffdc88"><circle cx="148" cy="38" r="8"/><circle cx="194" cy="36" r="8"/></g>
    <g fill="var(--deep)"><circle cx="150" cy="38" r="4.5"/><circle cx="196" cy="36" r="4.5"/></g>
    <path d="M218 41q8 3 4 11m4-17q12 8 6 21" stroke="var(--deep)" stroke-linecap="round" stroke-width="2" fill="none"/>
    ${reeds(11,107,.98)}${reeds(46,110,.67)}${reeds(285,101,-.8)}`
  ];
  const colors = [
   ['#e4ecd5','#254f3f','#82a585','#b5caa1','#edba64',169],
   ['#dbecef','#154860','#77acb7','#accfd2','#fff6da',102],
   ['#f6e6d1','#6c3a24','#c48f66','#e6be93','#efac5a',182],
   ['#e7e5f3','#393e64','#8390b3','#b8bfd7','#fffbdf',96]
  ];
  return scenes.map((scene,i)=>{
   const [paper, deep, mid, pale, sun, x] = colors[i];
   return {
    palette:`--paper:${paper};--deep:${deep};--mid:${mid};--pale:${pale}`,
    drawing:`<svg viewBox="0 0 540 109" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
     <circle cx="${x}" cy="45" r="31" fill="${sun}"/>
     <path fill="var(--pale)" d="M0 51Q51 23 103 48t98 4q48-28 92-13t109 9q100-31 138-17v78H0Z"/>
     <path fill="var(--mid)" d="M0 57q42-9 94 3t105 0q49-18 94-7t104-4q64-20 143-3v63H0Z"/>
     <path fill="var(--pale)" d="M0 72q51-7 128 0t153-3q77-13 259-6v46H0Z"/>
     <path fill="var(--paper)" d="M41 82h59l-6 2H37zm79 6h47l-4 2h-55zm-29 13h62l-5 2H86zm100-16h45l-4 2h-47zm53 17h49l-13 2h-40zm68-25h97l-31 3h-76zm54 20h119l-8 2H353zm94-13h52l-7 2h-51z"/>
     ${scene}
    </svg>`
   };
  });
})();
