const fs=require('node:fs');
for(const a of ['Q20','Q23','Q17','Q24']){
let src=['Q20','Q23'].includes(a)?'app.js':'meet.js';
let lines=fs.readFileSync('../../'+a+'/'+src,'utf8').split('\n');
let found=lines.map((s,i)=>[i+1,s.trim()]).filter(([n,s])=>/originalEntries|new meet|new entry|add entry|add swimmer|import.*file|valid[A-Za-z]*(?:Meet|File|State|Entry)|\.length.{0,12}(?:20|original|source|dataset|data)|type=.file|\.original\b|\.csv\b|csv.*import|import.*csv|\.json.{0,10}accept/i.test(s)).map(([n,s])=>n+' '+s.slice(0,250));
console.log(a,src,found.slice(0,28).join('\n'));
let o=JSON.parse(fs.readFileSync('work/'+a+'.json'));if(a==='Q23')console.log(Object.keys(o.events.E50));if(a==='Q17')console.log(Object.keys(o.state));
}