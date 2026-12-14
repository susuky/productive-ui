import {run} from './session.mjs'
await run('input/product',async session=>{
const {p,snap}=await session(320,480)
await p.fill('#search','Jamie');await p.locator('#search').blur()
await p.addStyleTag({content:`
header .bar{min-height:48px;padding-block:2px}
.title{padding-block:5px}
.filters{margin-bottom:7px}
tbody{gap:8px}
tr{padding:0;gap:0;overflow:hidden;grid-template-columns:minmax(0,max-content) minmax(0,1fr) auto}
.person,.loanId{padding:7px 8px 0 0;align-self:stretch;background:#e7efe9}
.person{padding-inline-start:9px}
.out,.due{padding:3px 9px 6px;background:#e7efe9}
td.tools{padding:0 8px;grid-row:3}
.note{font-size:.9rem;padding:4px 9px 7px}
.drawing{display:block}
.drawing svg{width:24px;height:24px}
.item{min-height:49px;gap:6px;font-size:.94rem}
.return,.returned{min-width:70px}
.return{background:#fff}
.today,.late{border-radius:4px;padding:1px 4px}
.today{background:#ffdf8e}
.late{background:#ffe7d9}
.progress{background:#fff}
`});await snap('study-ledger')
await p.addStyleTag({content:`
.person,.loanId,.out,.due{background:white}
tr{border-left:4px solid #53796b}
tr:has(.today){border-left-color:#dea01f}
tr:has(.late){border-left-color:var(--red)}
.progress{background:#e3f2ea}
.item{display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto;gap:2px 10px;padding-block:6px}
.drawing{grid-column:1;grid-row:1/3}
.drawing svg{width:32px;height:32px}
.toolName{grid-area:1/2;font-size:1rem;font-weight:600}
.tag{grid-area:2/2;justify-self:start;padding-block:1px}
.return,.returned{grid-column:3;grid-row:1/3}
.note{background:#f5f7f2}
`});await snap('study-stacked')
})
