const paths = {
  search:'M19 19l-4.5-4.5 M16.5 10a6.5 6.5 0 1 1-13 0a6.5 6.5 0 1 1 13 0',
  undo:'M4 11l5-5M4 11l5 5M5 11h9c4 0 6 2 6 6v1',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  open:'M3 18V5h7l2 3h8v3M3 19l3-8h16l-3 8Z',
  down:'M6 9l6 6 6-6',right:'m9 6 6 6-6 6',back:'m11 5-7 7 7 7M5 12h15',
  check:'m4 12 5 5L20 6',
  edit:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  bag:'M5 8h14l1 13H4L5 8zm4 1V6a3 3 0 0 1 6 0v3',
  note:'M5 3h14v12l-6 6H5zM13 21v-6h6M9 8h6M9 11h3'
};
function icon(name) {
  return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
}
for (const mark of document.querySelectorAll('[data-icon]')) mark.innerHTML=icon(mark.dataset.icon);

// Small hand-drawn labels for the three products in this batch.
const goods={
  RYE:`<path fill="#b86b32" d="M6 41Q5 22 32 13Q68 1 85 26Q94 42 80 52Q70 61 37 60Q7 60 6 41Z"/>
  <path fill="#e5a453" d="M6 38Q7 22 32 13Q58 3 74 19Q87 33 76 44Q63 53 31 52Q5 52 6 38Z"/>
  <path fill="#ffdf99" d="M21 34Q19 22 38 12Q32 19 30 28L27 36ZM38 32Q35 19 51 10Q45 19 46 29L46 36ZM56 30Q55 17 63 13Q60 21 65 31L64 37Z"/>
  <path d="M14 42l6 2m26 1 4-1m-19-3 4 1m34-1 4-4m5 12 5-7m-14 11 5-6m-13 9 3-4m-13 5 3-3M18 28l-3 3m60-7 2 5" fill="none"/> `,
  BUN:`<path d="M14 37Q10 19 35 11Q56 4 75 19Q89 31 77 49Q62 65 37 58Q14 55 14 37Z" fill="#bd652d"/>
  <path d="M17 39C12 27 19 18 34 12C57 4 82 18 79 33C79 50 51 58 33 49C17 42 22 24 39 20C54 15 71 24 69 34C67 45 49 49 38 42C28 36 35 25 47 27Q59 26 58 34Q55 41 45 37L48 33Q56 34 48 32Q39 31 42 37Q51 45 62 36Q68 24 48 24C29 23 25 38 38 45C56 53 80 39 71 24C63 12 40 10 28 23Q18 34 29 46Q20 46 17 39Z" fill="#efaa55"/>
  <path d="M19 44l6 8m3-4 6 8m7-3 4 5m8-4 2 4m9-6 2 3m7-9 1 3" fill="none"/>
  <path stroke="#ffe3a1" stroke-width="3.5" d="m26 23 2-2m-9 11 1-2m22-16 2-1m17 5 3 1m-23 7 2-1m11 20 2-1m6-12 2 2m11-2v3M33 38l1 2"/> `,
  TART:`<path fill="#ca7031" d="M11 31Q7 24 17 22Q14 16 25 16Q26 9 37 12Q45 5 53 11Q64 7 68 14Q78 11 79 21Q89 23 84 31Q90 36 82 40L77 50Q75 55 67 54Q62 61 54 58Q46 63 39 58Q30 61 26 55Q17 56 16 48Z"/>
  <path fill="#f8c466" d="M11 31Q7 24 17 22Q14 16 25 16Q26 9 37 12Q45 5 53 11Q64 7 68 14Q78 11 79 21Q89 23 84 31Q90 36 82 40Q82 45 73 44Q67 51 60 48Q51 54 44 49Q35 53 29 47Q20 48 18 42Q7 40 11 31Z"/>
  <ellipse cx="48" cy="30" rx="29" ry="14" fill="#ffe6a0"/>
  <path fill="#ef8a24" d="M22 31Q29 17 45 24Q54 11 67 24Q76 34 61 37Q53 46 39 39Q25 41 22 31Z"/>
  <path fill="none" d="M45 24q-7 5-6 15m0-5q12-12 22 3M19 43l6 11m5-7 5 10m9-8 2 10m14-11-2 9m14-12-3 7"/>
  <path stroke="#ffe198" stroke-width="3" d="M29 29l5-3m17-2 4-2m-8 13 5-1"/> `
};
function pastry(sku) {
  return goods[sku] ? '<svg aria-hidden="true" class="pastry" viewBox="0 0 96 70" stroke="#5d331e" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"><ellipse cx="48" cy="57" rx="39" ry="7" fill="#bd9352" opacity=".18" stroke="none"/>'+goods[sku]+'</svg>' : '';
}
