const {run,e,upstream}=require('./run.cjs')
run('clean',async a=>{await a.open();await a.pick('ice');await a.save('old')},[e.screens[0]],upstream)
