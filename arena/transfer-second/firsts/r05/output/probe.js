console.log(await page.evaluate(async s=>{
const viz=await Viz.instance(), j=JSON.parse(viz.renderString(s,{format:'json'}));
return [viz.renderString(s,{format:'svg'}),j.objects.map(({name,label,_gvid,nodes})=>({name,label,_gvid,nodes})),j.edges.map(({tail,head,_gvid})=>({tail,head,_gvid}))]
},dot));
