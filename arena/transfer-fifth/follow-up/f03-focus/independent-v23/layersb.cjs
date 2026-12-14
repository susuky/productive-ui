const {run}=require('./run.cjs')
run('layersb',async a=>{
 await a.open('Bay 81.svg','duck');await a.ui('se-text#sidepanel_handle');await a.settle()
 await a.ui(a.p.locator('#layerlist').getByText('Cliff 81',{exact:true}));await a.settle();await a.shot('switched')
 await a.ui('#layer_new img');await a.settle()
 if(a.w===1440)console.log(await a.p.locator('#se-prompt-dialog').evaluate(el=>el.shadowRoot.innerHTML.slice(-950)))
 await a.shot('prompt')
 if(await a.p.locator('#se-prompt-dialog input').isVisible()){await a.input('#se-prompt-dialog input','Reef '+a.w);await a.keys('Enter');await a.settle()}
 await a.state('added');await a.shot('result');await a.ui('se-text#sidepanel_handle');await a.save('layers')
})
