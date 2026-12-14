const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const project=path.resolve(__dirname,'../../../..'),copied=require('./navigation-02.json').copies
const out=process.argv[2]||'prepare'
fs.mkdirSync('downloads',{recursive:true})
for(const [kind,{copied:command}] of Object.entries(copied)){
 const temp=fs.mkdtempSync(path.resolve('temp-'+kind+'-'))
 const record={command,directory:path.basename(temp),kind}
 try{
  const src=['scripts','package.json','arena/competitors.json','arena/run.example.json','arena/domain-protocol.json','arena/transfer-eighth/protocol.json','arena/transfer-eighth/prepare-replay.py','arena/tasks/eighth-cue-desk','arena/tasks/eighth-tool-loans','arena/tasks/eighth-sql-workspaces','arena/tasks/queue','arena/transfer-eighth/inputs','arena/transfer-eighth/guides','skills','docs/arena/skills.json']
  for(let folder of fs.readdirSync(path.join(project,'arena'))){if(fs.existsSync(path.join(project,'arena',folder,'protocol.json')))src.push('arena/'+folder+'/protocol.json')}
  for(let name of src){if(fs.existsSync(path.join(project,name)))fs.cpSync(path.join(project,name),path.join(temp,name),{recursive:true})}
  const [exe,...args]=command.split(' ')
  const child=cp.spawnSync(exe,args,{cwd:temp,env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'},encoding:'utf8'})
  Object.assign(record,{status:child.status,stdout:child.stdout,stderr:child.stderr})
  console.log(kind,child.status,(child.stderr||child.stdout||'').slice(0,300))
  if(!child.status){
    const folder=path.join(temp,'.artifacts','arena',args[args.indexOf('--id')+1])
    const files=fs.readdirSync(folder,{recursive:true}).filter(f=>fs.statSync(path.join(folder,f)).isFile())
    record.files=files
    record.meta=JSON.parse(fs.readFileSync(path.join(folder,'run.json')))
    fs.copyFileSync(path.join(folder,'run.json'),'downloads/'+kind+'-run.json')
    const read=file=>fs.readFileSync(path.join(folder,file),'utf8')
    let task=record.meta.task.replace(/^eighth-/,'')
    const inputs=path.join(project,'arena','transfer-eighth','inputs',task)
    const guides=path.join(project,'arena','transfer-eighth','guides',kind)
    const list=dir=>fs.readdirSync(dir,{recursive:true}).filter(x=>fs.statSync(path.join(dir,x)).isFile())
    record.native={task:read('candidate/TASK.md').slice(0,145),files:files.filter(x=>x.startsWith('candidate/')).length}
    if(kind!=='legacy')record.native.startingFiles=list(inputs).length
    if(task==='cue-desk'){
     const show=JSON.parse(read('candidate/show.json'))
     record.native.show={title:show.title,count:show.cues?.length,first:show.cues?.[0]}
    }
    if(task==='tool-loans'){
     const sample=JSON.parse(read('candidate/sample.json'))
     record.native.lending=Object.fromEntries(Object.entries(sample).map(([k,v])=>[k,Array.isArray(v)?v.length:typeof v]))
    }
    if(task==='sql-workspaces'){
     record.native.sql={example:read('candidate/examples.sql').slice(0,80),dbTables:cp.spawnSync('python3',['-c','import sqlite3; db=sqlite3.connect("file:candidate/fixtures/workshop.sqlite?mode=ro",uri=True); print(db.execute("select name from sqlite_schema where type=\\x27table\\x27").fetchall())'],{cwd:folder,encoding:'utf8'}).stdout.trim(),runtime:files.filter(x=>x.endsWith('.wasm'))}
    }
    if(files.includes('guide/GUIDE.md')){
     let guide=read('guide/GUIDE.md')
     record.guide={frozenFiles:list(guides).length,deliveredFiles:files.filter(x=>x.startsWith('guide/')).length,title:guide.slice(0,156),sections:guide.split('\n').filter(x=>x.startsWith('## ')).slice(0,10),license:read('guide/LICENSE').slice(0,90)}
    } else record.guide=null
    console.log(kind,record.native,record.guide?.frozenFiles,record.guide?.deliveredFiles)
  }
 }catch(e){record.error=e.message;console.log(kind,record.error)}
 finally{fs.writeFileSync(out+'-'+kind+'.json',JSON.stringify(record,null,2)+'\n');fs.rmSync(temp,{recursive:true,force:true})}
}

