export default async s=>{
 const tools=s.path.join(s.artifacts,'diagram-design');
 const catalog=await s.runChild('diagram-catalog',['python3',s.path.join(s.candidate,'scripts/diagram-workspace.py'),'catalog','handoffs']);
 const prepare=await s.runChild('diagram-prepare',['python3',s.path.join(s.candidate,'scripts/diagram-workspace.py'),'prepare','--type','swimlane','--type','sequence','--out',tools]);
 s.diagramTools=tools;
 const sources=JSON.parse(await s.fs.readFile(s.path.join(tools,'SOURCES.json'),'utf8'));
 await s.record('diagram-acquisition.json',{catalog,prepare,sources});
 return{catalog,prepare,availableTypes:sources.available_types,selectedTypes:sources.selected_types,files:sources.files.length,readNext:sources.read_next};
};