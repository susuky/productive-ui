export default async g=>{
 const p=g.source.page;await p.setViewportSize({width:1440,height:1000});await p.getByRole('button',{name:'Continue workout',exact:true}).click();await p.bringToFront();
 const before=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize}));
 g.xkey('ctrl+0');for(let i=0;i<5;i++)g.xkey('ctrl+plus');await p.waitForTimeout(400);
 const after=await p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize}));
 await p.evaluate(()=>scrollTo(0,0));const active=await g.capture('20-native-browser-200-active',p);
 await p.getByRole('button',{name:'Workout notes',exact:true}).click();const note=await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('textbox',{name:'Workout notes',exact:true}).inputValue();
 const notes=await g.capture('21-native-browser-200-notes',p);
 let desktop;try{desktop=await g.desktop('21-native-browser-200-desktop');}catch(e){desktop={error:String(e)};}
 await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
 g.xkey('ctrl+0');await p.waitForTimeout(200);
 const input=await g.fs.readFile(g.path.join(g.evidence,'inputs/00-complete-input.atlas'));const prefix=input.subarray(0,16).toString('utf8');
 let native;if(prefix.trim().startsWith('{')){g.originalNative=JSON.parse(input);native={bytes:input.length,keys:Object.keys(g.originalNative)};}else{native={bytes:input.length,prefix};}
 const result={before,after,images:[active.image,notes.image,desktop],noteMatches:note===g.daily.noteCorrected,native};
 await g.fs.writeFile(g.path.join(g.evidence,'20-native-zoom-result.json'),JSON.stringify(result,null,2));return result;
};