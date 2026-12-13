const {run}=require('./base.cjs'),{bind}=require('./ui.cjs')
run(async open=>{
 const u=bind(await open('V33'),'repair/V33/1440x900')
 await u.imp('visual/V33/1440x900/downloads/06-active/checkin.json')
 await require('./continue.cjs')([u])
})
