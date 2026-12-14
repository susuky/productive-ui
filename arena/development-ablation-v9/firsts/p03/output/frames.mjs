import {run} from './session.mjs';
await run('input/product',async open=>{
const {p,act,snap,ctx}=await open(320);
for(let i=0;i<24;i++){
 console.log(i+1,await p.evaluate(()=>[document.querySelector('#go').getBoundingClientRect().top,document.querySelector('#caller').scrollHeight,document.querySelector('#following').getBoundingClientRect().bottom]));
 await act('#go');
}
await snap('original-end');
await ctx.close();
for(let [name,css] of [['base',''],['foot','.controls{order:4}'],['middle','.following{min-height:134px}']]){
const {p,act,snap,ctx}=await open(320);
if(css)await p.addStyleTag({content:`
:root{--pad:13px}
.live{padding-top:2px}
.liveTop button{min-height:44px;border:none}
.current{margin:0 0 10px}
.details{grid-template-columns:61px 1fr;gap:7px 3px;align-items:baseline}
.details dt:not(:first-child){margin:0}
.details dt{letter-spacing:.06em}
.note{font-size:14px}
.action{font-size:17px}
.trigger{font-size:20px}
.controls{padding:7px var(--pad);background:#15191f}
.following{padding:6px var(--pad) 0}
.preview+.preview{display:grid}
.preview{padding:3px 0;gap:3px;grid-template-columns:66px minmax(0,1fr) 44px}
.previewText strong{font-size:14px}
.previewText span{font-size:13px}
`+css})
for(let path of ['continue','correct']){
await act('#switch');
await p.fill('#query','C-017');
await act('[data-choose="C-017"]');
await act('#go');
await snap(name+'-after-'+path);
await act(path==='continue'?'#go':'#undo');
await snap(name+'-'+path);
}
await ctx.close()}
});
