// Static UI only. Palette names and swatch values are entered via DOM properties.
const paths = {
  paint: '<path d="M12 3a9 9 0 0 0 0 18h1a2.4 2.4 0 0 0 2-3.7 2 2 0 0 1 1.8-3.1H19c4.9 0 2.9-11.2-7-11.2Z"/><circle cx="7" cy="12" r=".8"/><circle cx="10" cy="8" r=".8"/><circle cx="15" cy="8" r=".8"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  edit: '<path d="m4 16-1 5 5-1L21 7l-4-4Zm10-10 4 4"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  remove: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5M4 15v5h16v-5"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  left: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 6V3H3v12h3"/>'
}

const icon = name => `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24"
  stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"
  stroke-linejoin="round">${paths[name]}</svg>`

export const panel = document.createElement('template')
panel.innerHTML = `
<style>
  :host {
    --ink:#193342;
    --accent:#006f64;
    --line:#d6dfe3;
    --soft:#eff4f5;
    color:var(--ink);
    font: 14px/1.4 system-ui, sans-serif;
    text-align:left;
    gap:9px;
  }
  *,*::before,*::after{box-sizing:border-box}
  [hidden]{display:none!important}
  button,input,select {font:inherit; color:inherit; min-width:0}
  button,select,input[type=color] {cursor:pointer; touch-action:manipulation}
  button {
    display:inline-flex; align-items:center; justify-content:center; gap:5px;
    border:0; padding:0 10px; font-weight:600; font-size:13px;
    border-radius:8px; height:38px; background:var(--soft); white-space:nowrap;
  }
  button:hover {background:#e2ebed}
  button:active {background:#d2e3e7}
  button:disabled {opacity:.4; cursor:default}
  button svg {flex:none}
  :focus-visible {outline:3px solid #2682e6; outline-offset:2px}
  .primary {color:white; background:var(--accent)}
  .primary:hover {background:#005c53}
  .danger {color:#ad2b31; background:#fff0ee}
  .danger:hover {background:#ffe0db}
  .flat {background:none}
  .icon {width:38px; padding:0; flex:none}
  #launcher {
    background:#f9fbfc; color:var(--ink); flex:none; gap:7px;
    height:35px; padding-inline:11px 8px; border:1px solid #e4ebef;
  }
  #launcher:hover, #launcher[aria-expanded=true] {background:#c8f3eb}
  #launcher[aria-expanded=true] svg:last-child {transform:rotate(180deg)}
  #launcher svg:first-child {color:var(--accent); width:20px; height:20px}
  #palette_holder {
    order:-1; min-width:0; margin-left:auto; padding:3px;
    background:#f9fbfc; border-radius:6px;
  }
  #js-se-palette {display:flex; overflow:auto; scrollbar-width:thin}
  #js-se-palette .square {
    flex:none; width:16px; height:23px; padding:0; border-radius:0;
    background:var(--color); position:relative;
  }
  #js-se-palette.custom {gap:3px}
  #js-se-palette.custom .square {width:30px; border-radius:4px}
  #js-se-palette .square:hover {box-shadow:inset 0 0 0 2px white,inset 0 0 0 3px #173342}
  #js-se-palette .square:first-child {border-radius:4px 0 0 4px}
  #js-se-palette .square:last-child {border-radius:0 4px 4px 0}
  .square[data-rgb=none] {--color:linear-gradient(135deg,white 46%,#d53037 47% 53%,white 54%)}
  #palette_popup {
    position:fixed; inset:auto 10px 56px auto; z-index:12;
    background:#fff; color:var(--ink); width:min(359px,calc(100vw - 16px));
    overflow:auto; overscroll-behavior:contain; max-height:calc(100dvh - 68px);
    border:1px solid #c2cfd4; border-radius:15px;
    box-shadow:0 12px 42px #17283038,0 2px 6px #17283014;
    padding:12px 15px 15px; scrollbar-width:thin;
  }
  .row,footer,header {display:flex; gap:7px; align-items:center; min-width:0}
  h2 {font-size:18px; line-height:1.3; letter-spacing:-.4px; margin:0; font-weight:650}
  header {margin-bottom:10px}
  header .icon {margin-left:auto; margin-right:-5px}
  #selection {font-size:12px; color:#43656d; margin-left:3px}
  #selector, input:not([type=file]) {
    height:40px; border:1px solid #bcccd3; background:#fff;
    border-radius:8px; padding:0 9px;
  }
  #selector {font-weight:600; flex:1}
  #new {padding:0 15px}
  .grid {
    display:grid; grid-template-columns:repeat(3,minmax(0,1fr));
    gap:8px; max-height:255px; overflow:auto; scrollbar-width:thin;
    padding:4px; margin:10px -4px 0;
  }
  .grid.default {grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;max-height:300px}
  .grid .square {
    position:relative; flex-direction:column; padding:0; gap:0; height:auto;
    background:white; border-radius:8px; font:600 12px/24px ui-monospace,monospace;
    box-shadow:inset 0 0 0 1px var(--line);
  }
  .square::before {
    content:''; display:block; width:100%; height:38px;
    box-shadow:inset 0 0 0 1px #142d3a20;
    border-radius:8px 8px 0 0; background:var(--color);
  }
  #js-se-palette .square::before {display:none}
  .default .square::before, #draft .square::before {border-radius:7px; height:41px}
  .grid .square:hover, .grid .square[aria-pressed=true] {outline:2px solid var(--accent); outline-offset:2px}
  .grid .square:focus-visible {outline:3px solid #2682e6; outline-offset:1px}
  footer {margin-top:12px; padding-top:12px; border-top:1px solid var(--line)}
  #import,#cancel {margin-left:auto}
  footer button {padding-inline:10px}
  #name {display:block; width:100%; margin:4px 0 12px}
  label, .legend {font-size:12px; font-weight:600; color:#415965}
  #color-entry {margin:4px 0 0}
  #picker {
    width:42px; flex:none; padding:3px; appearance:none;
    -webkit-appearance:none; background:white;
  }
  #picker::-webkit-color-swatch-wrapper {padding:0}
  #picker::-webkit-color-swatch {border:0; border-radius:5px}
  #hex {flex:1; font-family:ui-monospace,monospace}
  #add {min-width:72px; height:40px}
  #draft {grid-template-columns:repeat(6,minmax(0,1fr)); max-height:150px; margin-top:4px}
  #draft:empty {display:none}
  .legend {margin-top:14px; justify-content:space-between}
  #actions {display:flex; gap:4px; flex-wrap:wrap; margin-top:8px}
  #done {margin-left:auto}
  #notice {margin:10px 0 0; color:var(--accent); font-weight:500; font-size:13px; overflow-wrap:anywhere}
  #notice:empty {display:none}
  #notice.error {color:#ae2831}
  #question {overflow-wrap:anywhere}
  @media (max-width:780px) {
    #palette_holder {display:none}
    #launcher {height:40px}
    #palette_popup {right:8px; bottom:56px; max-height:calc(100dvh - 66px)}
    button {height:41px}
    input,select {font-size:16px}
    .grid {max-height:min(230px,calc(100dvh - 263px))}
    .grid.default {max-height:min(300px,calc(100dvh - 263px))}
  }
  @media (max-width:355px) {
    #palette_popup {padding:10px 12px 12px}
    footer {gap:5px}
    footer button {padding:0 8px}
    #launcher {gap:4px; padding-inline:8px 5px}
    #selection {font-size:11px}
    .grid {gap:6px}
    .grid.default {gap:4px;grid-template-columns:repeat(6,minmax(0,1fr))}
    #draft {max-height:95px}
    #actions button {padding-inline:7px}
  }
</style>
<button id="launcher" class="palette_expand_btn" aria-expanded="false" aria-controls="palette_popup" aria-haspopup="dialog">
  ${icon('paint')} Palettes ${icon('up')}
</button>
<div id="palette_holder"><div id="js-se-palette"></div></div>
<section id="palette_popup" role="dialog" aria-labelledby="heading" hidden>
  <header>
    <h2 id="heading">Palettes</h2>
    <span id="selection"></span>
    <button id="close" class="flat icon" aria-label="Close palettes" title="Close">${icon('close')}</button>
  </header>
  <div id="browse">
    <div class="row">
      <select id="selector" aria-label="Active palette"></select>
      <button id="new" class="primary" aria-label="New palette">${icon('plus')} New</button>
    </div>
    <div class="grid" id="colors" role="group" aria-label="Fill colors"></div>
    <footer>
      <button id="edit">${icon('edit')} Edit</button>
      <button id="copy" title="Copy SVG-Edit colors to a new palette">${icon('copy')} Copy</button>
      <button id="import" class="flat" title="Import palette JSON">${icon('upload')} Import</button>
      <input type="file" id="file" accept=".json,application/json" hidden>
      <button id="export" title="Export palette JSON">${icon('download')} Export</button>
    </footer>
  </div>
  <div id="editor" hidden>
    <label for="name">Palette name</label>
    <input type="text" autocomplete="off" id="name" placeholder="Name your palette">
    <label id="color-label" for="hex">Hex color</label>
    <div id="color-entry" class="row">
      <input id="picker" aria-label="Color picker" type="color" value="#077d73">
      <input id="hex" autocomplete="off" autocapitalize="characters" type="text" placeholder="#00796B" spellcheck="false">
      <button id="add" class="primary" aria-label="Add color">Add</button>
    </div>
    <div class="legend"><span id="count"></span></div>
    <div class="grid" id="draft" role="group" aria-label="Edit swatches"></div>
    <div id="actions" hidden>
      <button id="earlier" class="icon" aria-label="Move color left" title="Move left">${icon('left')}</button>
      <button id="later" class="icon" aria-label="Move color right" title="Move right">${icon('right')}</button>
      <button id="remove" class="danger" aria-label="Remove color">${icon('remove')} Remove</button>
      <button id="done">Done</button>
    </div>
    <footer>
      <button id="delete" class="danger icon" aria-label="Delete palette" title="Delete palette">${icon('remove')}</button>
      <button id="cancel" class="flat">Cancel</button>
      <button id="save" class="primary">Save palette</button>
    </footer>
  </div>
  <div id="confirm" hidden>
    <p id="question"></p>
    <footer>
      <button id="keep">Cancel</button>
      <button id="erase" class="danger">Delete palette</button>
    </footer>
  </div>
  <p id="notice" role="status" aria-live="polite"></p>
</section>`
