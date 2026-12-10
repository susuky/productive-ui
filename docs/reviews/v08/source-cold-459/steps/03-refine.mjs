export default async s=>{
 const f=s.path.join(s.docs,'print-studio/render.mjs');
 const original=await s.fs.readFile(f,'utf8');
 await s.fs.writeFile(s.path.join(s.docs,'print-studio/render-first.mjs'),original);
 let next=original.replace('const fullFlow=',"const wrap=(value,limit)=>String(value).split(/\\s+/).reduce((lines,word)=>{const last=lines.length-1;if(last>=0&&(lines[last]+' '+word).length<=limit)lines[last]+=' '+word;else lines.push(word);return lines;},[]);\nconst fullFlow=");
 const before="txt(x+20,y+35,heading,16,'body',c.ink,'start','font-weight=\"600\"')+txt(x+20,y+61,detailOverride||item.detail,12,'body',c.muted)";
 const after="wrap(heading,24).map((value,i)=>txt(x+20,y+26+i*20,value,16,'body',c.ink,'start','font-weight=\"600\"')).join('')+wrap(detailOverride||item.detail,30).map((value,i)=>txt(x+20,y+62+i*16,value,12,'body',c.muted)).join('')";
 if(!next.includes(before))throw Error('Expected box renderer missing');
 next=next.replace(before,after).replace('<ol class="text-flow">','<ol id="text-handoff" class="text-flow">').replace('<details id="text-handoff">','<details>');
 const scriptStart=next.indexOf('<script>document.querySelector');
 if(scriptStart<0)throw Error('Expected anchor script missing');
 const scriptEnd=next.indexOf('</script>',scriptStart);
 next=next.slice(0,scriptStart)+next.slice(scriptEnd+'</script>'.length);
 await s.fs.writeFile(f,next);
 const generation=await s.runChild('refined-generation',['node',f,s.path.join(s.docs,'print-studio/model.json'),s.path.join(s.evidence,'refined')]);
 const probes=['/home/nvidia/ping/productive-ui/.venv/bin/python','/home/nvidia/ping/productive-ui/.artifacts/skill-refinement-453/venv/bin/python','/home/nvidia/ping/productive-ui/.artifacts/skill-refinement-453/.venv/bin/python'];
 const available=[];
 for(const file of probes){try{await s.fs.access(file);available.push(file);}catch{}}
 await s.record('first-corrections.json',{generation,changes:['Complete labels naturally wrapped at the maintained width budget','Native fragment navigation targets the text list inside details','The arbitrary anchor-toggle script is removed'],preserved:'first/',availablePythonProbes:available});
 return{generation,availablePythonProbes:available};
};