addSourceTools(
  ace.edit('editor'),
  editor=>editor.execCommand('find'),
  editor=>editor.getValue()
)
const pane=document.querySelector('#review-pane')
pane.style.containerType='inline-size'
const options=document.querySelector('#options')
const raw=document.querySelector('#raw')
raw.lastChild.nodeValue=' Raw SVG'
const fit=document.createElement('style')
fit.textContent=[
  '#options{overflow-x:auto}',
  '#options nav[aria-label="Source tools"]{gap:4px!important}',
  '@container (max-width:850px){#options{gap:6px;padding-inline:6px}#options label{gap:3px}#options select{padding-inline:4px}#options :is(a#download,input[type=button],button){padding-inline:6px!important}}',
  '@container (max-width:665px){#options{gap:5px}#options #format{font-size:0;gap:0}#format select{font-size:14px}}'
].join('')
document.head.appendChild(fit)
