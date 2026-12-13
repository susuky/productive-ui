const {test,file,save}=require('./local.cjs')
test(require('node:path').resolve(__dirname,'../reviewed-v1/site'),async ({start})=>{
 const {p,shot,body,errors,act,press,env}=await start(320,480)
 const btn=name=>p.getByRole('button',{name,exact:true})
 await act(btn('More tools'));await shot('more-tools')
 const tools=await p.locator('body').ariaSnapshot()
 await press('Escape')
 const down=p.waitForEvent('download',{timeout:3500}).catch(e=>String(e))
 await act(btn('Save review'))
 const d=await down,ui=await p.locator('body').ariaSnapshot()
 let saveformat=''
 if(typeof d!=='string'){await d.saveAs(file('default-'+d.suggestedFilename()));saveformat=require('node:fs').readFileSync(file('default-'+d.suggestedFilename()),'utf8').slice(0,950)}
 console.log(tools.slice(0,1000),saveformat||d,ui.slice(-500))
 if(!await btn('DOT').isVisible())await press('Escape')
 await act(btn('DOT'));await act(btn('Editor settings'))
 let settings=await p.locator('body').ariaSnapshot();console.log(settings.slice(-1200))
 save('menus.json',{tools,ui,saveformat,settings,errors})
 await env.close()
})
