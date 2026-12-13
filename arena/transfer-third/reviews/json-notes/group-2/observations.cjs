const fs=require('node:fs');
for(const a of ['V16','V20','V02','V14'])for(const label of ['1440x900-origin','390x844-phone','320x568-phone','390x640-phone','320x480-phone',...['390x844','320x568','390x640','320x480'].map(s=>'1440x900-back-'+s)]){
 const name='trace/'+a+'-'+label+'.json';if(!fs.existsSync(name))continue;const l=require('./'+name);
 console.log(name);
 for(const e of l)if(e.stage&&label.includes('origin')||e.stage&&(!e.stage.includes('search')&&e.stage!=='tree'&&e.stage!=='code')){
 const short=e.current.join('|').replace(/\s+/g,' ').slice(0,98),pos=(k)=>e.treeCells[k]?Math.round(e.treeCells[k].y):'.';
 console.log(e.stage,e.rows.map(x=>x.split(':').pop()).join('/'),pos(1),pos(7),pos(8),e.note,short,e.dialogs?.length, e.stage.includes('search')?e.titleCellBounds.map(v=>Math.round(v.y)):[])
 }else if(e.name&&!e.workKeys)console.log(e.name,e.matches);
}
