const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
const fs=require('fs'),path=require('path');
async function more(s,file,kind,first){
const {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,point}=s;
await Open([file,first]);if(kind==='geometry'){
if(first!=='silt')return;
let t=await L('#silt').boundingBox();if(t&&t.width>4&&t.height>4)await act('#silt');else await act('#cape');await K('ArrowRight');await snap('more');
}else if(kind==='xy'){
let b=(await require('./letters.cjs').Glyph(s,'reed'))[1];await point(b[0]+4,b[1]+9);await K('ArrowDown');await snap('more');await cycle('more');await dl('next')
}else if(kind==='text'){
await act('#tool_text');let g=({tidal:'cedar',cove:'loft'})[first]||first;let b=(await require('./letters.cjs').Glyph(s,g));if(!b.length)throw Error('missing '+g);let t=b.at(-1);await point(t[0]+t[2]*.83,t[1]+t[3]*.48);await type('ZZ');await snap('more');await cycle('more','Control+z','Control+y');await dl('next')
}else if(kind==='palette'){
await act('#bay1');await K('ArrowDown');await snap('more');await dl('next')
}else{await act('#'+first);await K('ArrowRight');await snap('more');await dl('next')}}
async function fresh(file,kind,first,wh,tag){await run(tag,s=>more(s,path.resolve(file),kind,first),[wh])}
;(async()=>{for(let tp of process.argv.slice(3)){
if(tp==='zero'){for(let wh of screens)await fresh('geometry/limits'+wh[0]+'-16.svg','move','cape',wh,'zero-')}else if(tp==='geometry'){for(let wh of screens)for(let label of ['dims','limits','round','base']){let parent=label==='base'?'add':'geometry',logs=JSON.parse(fs.readFileSync(parent+'/'+label+wh[0]+'.json'));for(let d of logs.downloads)await fresh(parent+'/'+d.file,'geometry','silt',wh,label+d.n+'-')}}else{
for(let wh of screens){let w=wh[0],aa=w===1440?'focus3':'focus',bb=w===1440?'basic3':'basic',cc=w===1440?'paint3':'paint2';
let cases={basic:[[bb+'/doc'+w+'-Aback.svg','move','silt'],[bb+'/doc'+w+'-Bback.svg','move','mint'],['basic/prop'+w+'-fields.svg','move','cape'],['basic2/draw'+w+'-draw.svg','move','silt'],['add/layer'+w+'-with-layer.svg','move','svg_1'],[cc+'/flow'+w+'-again.svg','move','silt']],paint:[['paint/multi'+w+'-single.svg','palette','bay1'],['paint/shift'+w+'-fill.svg','palette','bay1'],['paint/multi'+w+'-amber.svg','palette','bay1'],['paint/transfer'+w+'-more.svg','move','silt']],words:[['words/xys'+w+'-reed.svg','xy','reed'],['words/typed'+w+'-typed.svg','text','hill'],['words/compose'+w+'-compose.svg','text','tidal'],['words/canvas'+w+'-canvas.svg','text','hill'],['words/fresh'+w+'-fresh.svg','text','svg_1'],[aa+'/activeAs'+w+'-direct.svg','text','tidal'],[aa+'/activeSave'+w+'-direct.svg','text','tidal']],hits:['old','new','compact'].flatMap(label=>['cedar','loft'].map(target=>['hits/'+label+target+w+'-edit.svg','text',target==='cedar'?'tidal':'cove']))};
let i=0;for(let [file,kind,first] of cases[tp]){let key=tp+(i++)+'-';if(fs.existsSync(file))await fresh(file,kind,first,wh,key);else console.log('missing',file)}
}
}
}})()
