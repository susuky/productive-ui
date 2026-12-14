import {open,root,close} from './lab.mjs'
import fs from 'node:fs'
const cues=JSON.parse(fs.readFileSync('input/show.json')).cues.slice(15,20)
try {
const p=await open(320,480),urls=[]
await p.goto(root+'show.json')
for(const file of [false,true])for(const step of [0,1]){
const [c,...tail]=cues.slice(step)
await p.setContent(`<meta name="viewport" content="width=device-width, initial-scale=1"><style>@font-face{font-family:I;src:url(fonts/inter.ttf)}@font-face{font-family:B;src:url(fonts/barlowcondensed.ttf)}*{box-sizing:border-box}body{font:14px I;margin:0;background:#15191d;color:white;border-right:2px solid #444}header,footer,article,main{padding:12px}header,footer,article{display:flex;align-items:center;gap:10px;border-bottom:1px solid #393f42}header,footer{justify-content:space-between}small{font-size:12px;color:#b9c5cf}p{margin:8px 0}b{color:#6ceac1}strong{font:32px B}i{min-width:78px;font:23px B}span{font:bold 24px I;background:#6ceac1;color:#002d21;border-radius:6px;padding:10px 24px;text-align:center}footer{position:fixed;bottom:0;width:100%;background:#15191d}main{background:#21282a}.LX{color:#ffca60}.SND{color:#65bdfd}.FLY{color:#d2a7ff}</style>
<header><b>The Paper Window</b>${file?'Files':'Cue sheet ≡'}</header>
<main><small>NEXT CUE　·　SCENE TWO</small>${file?'<span style="float:right">GO</span>':''}<p><strong class="${c.department}" style="font-size:${file?34:48}px">${c.department} ${c.number}</strong></p><b style="color:white;font-size:${file?17:21}px">${c.trigger}</b><p>${c.action}</p><small>${c.note}</small></main>
<header><b>${file?'Cue sheet':'Following'}</b>${file?'Search':'Edit'}</header>
${(file?cues:tail).map(x=>`<article><i class="${x.department}">${x.department} ${x.number}</i><div>${x.trigger}<br><small>${x.action}</small></div></article>`).join('')}
${file?'':'<footer>↶ Undo<span style="width:70%">GO</span></footer>'}`)
await p.evaluate(()=>document.fonts.ready)
urls.push('data:image/png;base64,'+(await p.screenshot()).toString('base64'))}
await p.setViewportSize({width:1280,height:480});await p.setContent('<style>body{margin:0;display:flex}</style>'+urls.map(u=>'<img src="'+u+'">').join(''));await p.screenshot({path:'output/trial.png'})}finally{await close()}
