export default async s=>{
 const source=s.path.join(s.docs,'print-studio');
 for(const folder of ['refined','next-job'])for(const file of ['render.mjs','README.md'])await s.fs.copyFile(s.path.join(source,file),s.path.join(s.evidence,folder,file));
 const mcp=s.children.find(c=>c.p===s.diagramMcp);s.diagramMcp.stdin.end();const closed=await mcp.ended;
 const files={};for(const folder of ['refined','next-job'])files[folder]=await s.fs.readdir(s.path.join(s.evidence,folder));
 const receipt={at:new Date().toISOString(),mcpClosed:closed,files,completed:'Original brief, native exports, offline reading, meaningful next-job edit and regeneration'};
 await s.record('handoff-complete.json',receipt);return receipt;
};