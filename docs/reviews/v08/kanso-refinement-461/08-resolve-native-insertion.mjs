import {createRequire} from 'node:module';
export default async function(s){
 const require=createRequire(s.path.join(s.source,'package.json'));
 const entry=require.resolve('@blocknote/core'),base=s.path.dirname(s.path.dirname(entry));
 const files=await s.fs.readdir(base,{recursive:true});
 const names=files.filter(x=>/slash|suggestion|insertOrUpdate/i.test(x)&&/\.(ts|js|map)$/.test(x));
 const snippets=[];
 for(const name of names){let text;try{text=await s.fs.readFile(s.path.join(base,name),'utf8');}catch{continue;}
 const pos=text.indexOf('export function insertOrUpdateBlockForSlashMenu');
 const pos2=text.indexOf('export const insertOrUpdateBlockForSlashMenu');
 const start=pos>=0?pos:pos2;
 if(start>=0)snippets.push({name,text:text.slice(Math.max(0,start-100),start+6000)});
 }
 if(!snippets.length){for(const name of files.filter(x=>/\.map$/.test(x)&&!x.includes('node_modules')).slice(0,15)){
  try{const map=JSON.parse(await s.fs.readFile(s.path.join(base,name),'utf8'));for(let i=0;i<(map.sourcesContent||[]).length;i++){const text=map.sourcesContent[i]||'';const pos=text.indexOf('export function insertOrUpdateBlockForSlashMenu');const pos2=text.indexOf('export const insertOrUpdateBlockForSlashMenu');const start=pos>=0?pos:pos2;if(start>=0)snippets.push({name:map.sources[i],text:text.slice(Math.max(0,start-100),start+6000)});}}catch{}
 }}
 await s.record('08-upstream-insertion-source.json',{entry,base,names,snippets});return{entry,base,names,snippets};
}