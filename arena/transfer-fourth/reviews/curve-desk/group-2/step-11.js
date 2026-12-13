await each(s=>s.phone,async s=>{await s.ctx.close();sessions.delete(s.name)})
globalThis.fresh=async s=>{
 const name={V11:'新增空白分析',V22:'新增分析',V04:'新建',V17:'新分析'}[s.alias]
 await fileMenu(s)
 await btn(s,name)
 await snap(s,'new-analysis')
}
await each(s=>s.role==='sequence',fresh)
await extra('reimport')
await each(s=>s.role==='reimport',async s=>{
 const src=sessions.get(s.alias+'-1440x900-visual')
 await inputFiles(s,['standards'],{file:src.std});await snap(s,'standards-reloaded')
})
