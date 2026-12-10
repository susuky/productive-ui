export default async function(s,cmd){
 await s.fs.appendFile(s.path.join(s.evidence,'actions.ndjson'),JSON.stringify({at:new Date().toISOString(),label:cmd.label,code:cmd.code})+'\n');
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 return await new AsyncFunction('s',cmd.code)(s);
}
