globalThis.matrix309=async function(k,variant='after',view='main'){
 await use(k,variant); const rows=[];
 for(const mode of ['normal','fixed-root','root-and-spacing','chrome-native200']){
  let settings;if(mode==='chrome-native200'){settings=await context.newPage();await settings.goto('chrome://settings/appearance');await settings.locator('#zoomLevel').selectOption('2');}
  for(const [width,height,label]of [[1440,1000,'1440'],[390,844,'390'],[320,568,'320x568']]){
   await page.setViewportSize({width,height});await page.reload({waitUntil:'networkidle'});await delay(100);
   if(k==='borrowed')await page.locator('[data-select="T10"]').click();
   if(mode==='fixed-root'||mode==='root-and-spacing')await textScale(mode);
   await page.evaluate(()=>scrollTo(0,0));await delay(200);
   const name=k+'-'+variant+(view==='main'?'':'-'+view)+'-'+mode+'-'+label,metrics=await layout();
   await observe(name);await screen(name);rows.push({mode,width,height,metrics});
  }
  if(settings){await settings.locator('#zoomLevel').selectOption('1');await settings.close();}
 }
 await page.setViewportSize({width:1440,height:1000});await page.reload({waitUntil:'networkidle'});
 fs.writeFileSync(path.join(E,k+'-'+variant+(view==='main'?'':'-'+view)+'-matrix.json'),JSON.stringify(rows,null,2));return rows;
};