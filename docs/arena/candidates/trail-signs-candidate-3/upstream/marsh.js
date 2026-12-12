// Original vector illustrations for the Heron Marsh wayfinding signs.
function landscape(id) {
  const {sky,sun,far,water,wave,near,ink,accent} = ({
    T01: {sky:'#f7e8b9',sun:'#ec9c4a',far:'#d7be6e',water:'#b0ba79',wave:'#f6e4a4',near:'#6d904e',ink:'#294f37',accent:'#9a542a'},
    T02: {sky:'#d3ebf0',sun:'#fff5c6',far:'#97c3c8',water:'#65aab3',wave:'#b4e0de',near:'#3b8583',ink:'#10475a',accent:'#e57737'},
    T03: {sky:'#f7dcca',sun:'#ee9369',far:'#d6a890',water:'#b4adb0',wave:'#ffe0be',near:'#746f78',ink:'#49363a',accent:'#ad6442'},
    T04: {sky:'#d8ead3',sun:'#fff7ca',far:'#9ec594',water:'#69aa98',wave:'#c1e6bd',near:'#398575',ink:'#144c42',accent:'#bad358'}
  })[id];
  const svg = (body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 132" fill="${ink}">
       <circle cx="${id==='T01'?228:165}" cy="57" r="37" fill="${sun}"/>
       <path d="M0 69Q57 49 95 63T162 63Q239 33 297 53L360 43V92H0Z" fill="${far}"/>
       <path d="M0 55Q25 60 60 68T165 77C230 72 264 55 360 55V100H0Z" fill="${near}"/>
       <path d="M0 79Q55 72 129 78T277 77L360 75V132H0Z" fill="${water}"/>
       <path fill="${wave}" d="M20 87l78-2 63 2-65 2zM142 82h116l-55 3zM130 98l104-4 54 2-91 3zM37 115l155-3-72 5zM203 108l137-5-57 5zM160 126l84-4 70 2zM63 102l81-1-27 3z"/>
       ${body}
     </svg>`);
  function sedge(x,y,k=1,color=ink) {
    return `<path transform="translate(${x} ${y}) scale(${k} ${Math.abs(k)})" fill="${color}" d="M0 0Q-7-35-36-54Q-10-46 0-21Q-2-55-14-75Q5-54 5-23Q8-62 28-80Q12-53 12-21Q26-47 46-46Q30-42 17 0Z"/>`;
  }
  function reed(x,y,angle) {
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      <path d="M-1-7h2l1 138h-4z"/>
      <rect x="-4.5" width="9" height="30" rx="4.5" fill="${accent}"/>
      <path d="M0 70Q3 42 18 25Q9 44 0 95Q-5 56-24 45Q-7 49 0 70Z"/>
    </g>`;
  }
  if (id==='T01') return svg(`
    <path d="M111 30q10-4 17 2q4-8 18-9q-10 3-17 14q-7-6-18-7M156 43q10-5 17 1q6-8 17-7q-11 3-16 11q-7-5-18-5M153 15q6-2 11 1q3-6 13-5q-8 2-12 9q-4-4-12-5"/>
    ${sedge(327,107,-1.15,near)}${sedge(308,99,.84,near)}${sedge(55,120,.65,near)}
    ${reed(329,12,6)}${reed(352,31,10)}${reed(298,28,-3)}${reed(270,44,-12)}${reed(50,41,10)}${reed(12,23,-8)}${reed(78,51,5)}
    ${sedge(294,143,-1.15)}${sedge(326,136,.94)}${sedge(354,120,-.76)}${sedge(267,141,-.7)}${sedge(86,139,-.62)}${sedge(40,127,.86)}${sedge(9,111,.7)}
    <path d="M0 96L131 122l-50-1 75 11H0ZM360 101l-93 6 47 4-107 9 62 2-93 10h184Z"/>`);
  if (id==='T02') return svg(`
    ${sedge(34,119,.91,near)}${sedge(73,123,-.65,near)}${sedge(17,132,.93)}
    <path d="M0 108l132 14-55 1 68 9H0ZM360 96l-48-17-26-21 14 20-96-9 31 10 75 10 50 30Z"/>
    <g transform="translate(0 1)">
      <path d="M261 66l-7 9-9-1 9 4 6-1 5-10 7 9 8 3-5-5-6-12" fill="${accent}"/>
      <path d="M277 52l34 16-19-1 9 7-30-10z"/>
      <path d="M231 32c-2-19 23-26 38-21l11-2-4 5 11 1-13 5 6 3-16 2c-3 5 2 11 9 16l23 25-33 4c-27-2-29-18-32-38Z"/>
      <path d="M235 34q3 31 28 35l19-4-26-29Z" fill="${accent}"/>
      <path d="M232 32l24 3-12 12zM258 24l10 1-7 9-7-1z" fill="#fff9da"/>
      <path d="M232 26l-51 6 57 1z"/>
      <path d="M236 19q8-9 29-5l-8 3-2 3zM252 39q15-8 23 4l18 19-17-4 7 7q-21-4-31-26" fill="#13889a"/>
      <path d="M253 38q9 6 17 5l12 12-12-6 2 6-11-6z"/>
      <path d="M243 26l16-4-9 9z" fill="${accent}"/>
      <circle cx="242" cy="24" r="4" fill="#ffffed"/><circle cx="243" cy="24" r="3"/>
    </g>${sedge(355,140,-.82)}${sedge(321,146,-.6)}`);
  if (id==='T03') return svg(`
    ${sedge(33,98,.61,near)}${sedge(60,103,.55,near)}${sedge(335,97,-.71,near)}
    <path d="M46 89q43 1 79-15t95-7q18-5 23-17c1-20 25-26 40-18q10-6 12 8l6 10q28 3 17 17l-19 11-15 11-136 1-45 4z"/>
    <circle cx="258" cy="37" r="8"/><circle cx="258" cy="38" r="4" fill="${accent}"/>
    <path d="M285 51q16-3 31 5c5 13-12 20-24 21l-16 12-54-2q43-9 46-23z" fill="#e4b389"/>
    <path d="M277 49q10-12 17 0l-8-3z"/><circle cx="286" cy="49" r="3"/><circle cx="285" cy="48" r="1" fill="#fff"/>
    <path d="M304 54q6-5 17-1c2 6-3 10-10 9z"/>
    <path d="M276 57l-26-4m26 8-30 4m31 0-19 8m50-6-7 2-6-2m9-3-6-3" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M97 89l170-4 34 3-99 4zM65 98l91-3 35 3zM287 78h46l-23 4z" fill="${wave}"/>
    <path d="M0 90l103 19-39 1 76 20H0ZM360 110l-137 17 66 5h71Z"/>
    ${sedge(17,129,.88)}${sedge(54,132,.62)}${sedge(351,136,-.71)}`)
  return svg(`
    ${sedge(44,112,.94,near)}${sedge(320,109,-1.05,near)}
    <path d="M88 100a48 8 0 1 1-4-3l-35 3zM172 108a85 14 0 1 1 7 6l52-5zM61 130a49 7 0 1 1 8 3l29-4z" fill="${ink}"/>
    <path d="M185 109a71 10 0 1 1 12 3l35-5z" fill="${near}"/>
    <path d="M216 95q-23-20 2-27 4-17 26-20 3-22 20-14 12-15 23 2l4 15q14 4 8 15l-11 8-4 15 18 9-15 3-24-9-23 10-35-1z"/>
    <path d="M231 87q-2-15 20-24l42-4q7 4-6 13l-11 16-28 10Z" fill="#fcdea0"/>
    <path d="M212 90q-8-20 10-17 1-16 26-20l17-4 27 7q3 6-11 6h-27l-10 8-12 21z" fill="${accent}"/>
    <circle cx="256" cy="44" r="11" fill="${accent}"/><circle cx="257" cy="43" r="7"/><circle cx="260" cy="41" r="2" fill="#fff"/>
    <path d="M214 94q-15-25 13-17l12 7-15-1 20 13 7 6-47 2zM241 79l14-10-1 19 12 9 11 1-11 2 5 6-10-5-10 3 3-5z"/>
    <path d="M218 57l-14-5m18-5-9-11m19 7-1-14" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
    ${sedge(355,130,-.95)}${sedge(6,140,.78)}`)
}
