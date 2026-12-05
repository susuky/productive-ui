const fs=require('node:fs');
function file(p,fn){fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')));}
const a='docs/studies/current-input/new-product/refinement-11/app/';
file(a+'index.html',s=>s.replace('<input name="bean" required maxlength="100" placeholder="例：果丁丁、日常配方" autocomplete="off">','<textarea class="short-text bean-title" name="bean" required maxlength="100" rows="1" placeholder="例：果丁丁、日常配方" autocomplete="off"></textarea>'));
file(a+'app.js',s=>s.replace("+icon('edit')+'</button><button class=\"icon-button\" data-archive=","+icon('edit')+'<span>編輯</span></button><button class=\"icon-button\" data-archive=").replace("+icon(n.archived?'restore':'archive')+'</button></div>","+icon(n.archived?'restore':'archive')+'<span>'+(n.archived?'還原':'封存')+'</span></button></div>"));
file(a+'styles.css',s=>s+`
/* Refinement 11: clear actions, readable provenance and a title that follows the page. */
:root{--muted:#555d50}
.detail-tools{gap:6px;flex-wrap:wrap}
.detail-tools .icon-button{width:auto;min-width:max-content;height:auto;min-height:40px;padding:7px 10px;gap:6px;font-size:.875rem;line-height:1.5;color:#46543f}
.detail-tools .icon-button svg{width:17px;height:17px;flex:none}
.detail-tools .icon-button span{white-space:nowrap}
.detail-date,.detail-meta,.recipe-stats dt,.recipe-grind>span,.ratio{font-size:.875rem;line-height:1.6;color:#555d50}
.detail-cover.long-title .detail-title{font-size:1.75rem;line-height:1.4;text-wrap:pretty}
.detail-cover.long-title{grid-template-columns:minmax(0,1fr) 68px;gap:16px}
.detail-cover.long-title .coffee-art{width:68px;height:88px}
.note.active .note-title{display:block;-webkit-line-clamp:unset}
.field textarea.bean-title{field-sizing:content;min-height:2.9em;line-height:1.6;resize:vertical;overflow-wrap:anywhere}
@media(max-width:520px){
 .detail-cover.long-title{grid-template-columns:minmax(0,1fr)}
 .detail-cover.long-title .detail-title{font-size:1.3125rem;line-height:1.45}
 .detail-top{row-gap:8px}
 .detail-tools{gap:4px}
 .detail-tools .icon-button{padding:6px 8px;min-height:40px}
 .detail-meta{font-size:.875rem}
}
`);
file(a+'sw.js',s=>s.replace(/refinement-10/g,'refinement-11'));
const g='docs/studies/plain-brief-gear/refinement-5/app/';
file(g+'app.js',s=>{
const old='<div class="borrower-cell"><div class="borrower-name">\'+esc(l.borrower)+\'</div>';
const next='<div class="borrower-cell"><button class="borrower-name borrower-link" data-action="detail" data-id="\'+esc(l.id)+\'" aria-label="查看\'+esc(l.borrower)+\'的借用">\'+esc(l.borrower)+\'</button>';
if(s.split(old).length!==3)throw Error('Expected active and history borrower cells');
s=s.split(old).join(next);
s=s.replace("else a.removeAttribute('aria-current');});","else a.removeAttribute('aria-current');});\n    $('.main-nav a[aria-current=\"page\"]')?.scrollIntoView({block:'nearest',inline:'nearest'});");
return s;
});
file(g+'styles.css',s=>s+`
/* Refinement 5: the loan reads as a handoff; names and return actions keep their shape. */
.object-link .gear-name{text-decoration:none;color:#294d36;font-weight:620;line-height:1.55}
.object-link:hover .gear-name,.object-link:focus-visible .gear-name{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em}
.borrower-link{display:block;border:0;background:none;padding:3px 0;text-align:left;font:inherit;font-size:1.0625rem;font-weight:620;line-height:1.5;color:var(--ink);cursor:pointer}
.borrower-link::after{content:'›';display:inline;margin-inline-start:.4em;color:#5b7055;font-weight:400}
.borrower-link:hover{text-decoration:underline;text-underline-offset:.2em}
.row-action .button{white-space:nowrap;min-width:max-content}
.ledger-head,.loan-row{grid-template-columns:minmax(0,1fr) minmax(0,.42fr) minmax(5em,.33fr) max-content}
.main-nav{flex-wrap:nowrap;min-width:0;overflow-x:auto;scrollbar-width:none;gap:24px}
.main-nav a{flex:none}
.main-nav::-webkit-scrollbar{display:none}
@media(max-width:720px){
 .main-nav{flex:1 0 100%;width:100%;gap:24px;min-height:47px;overflow-x:auto;flex-wrap:nowrap}
 .main-nav a{padding-block:10px;min-height:44px}
 .loan-row{grid-template-columns:minmax(0,1fr) max-content}
 .borrower-link{font-size:.9375rem}
 .borrower-cell,.due-cell{min-width:0}
 .row-action{align-self:start}
}
`);
file(g+'sw.js',s=>s.replace(/refinement-4/g,'refinement-5'));
console.log(JSON.stringify({updated:['A11 index.html/app.js/styles.css/sw.js','G5 app.js/styles.css/sw.js']}));
