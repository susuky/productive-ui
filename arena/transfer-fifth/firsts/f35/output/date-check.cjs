const run=require('./host.cjs')
run(async launch=>{
 const {enlargeText}=await import('../guide/scripts/text-enlargement.mjs')
 const p=await launch(320,500,true)
 await p.tap('[data-id=h-6] button');await p.evaluate(enlargeText,2)
 for (const [i,style] of [
 '#at{height:auto;white-space:normal}#at::-webkit-datetime-edit-fields-wrapper{white-space:normal;display:block}',
 '#at{height:auto;white-space:normal;min-height:3.5em} #at::-webkit-datetime-edit{overflow:visible;white-space:normal;display:flex;flex-wrap:wrap} #at::-webkit-datetime-edit-fields-wrapper{white-space:normal;display:flex;flex-wrap:wrap}',
 '#at{height:auto;white-space:normal;min-height:3.5em}#at::-webkit-datetime-edit-fields-wrapper{white-space:normal;display:grid;grid-template-columns:repeat(5,auto)}'
 ].entries()){
 const sheet=await p.addStyleTag({content:style})
 await p.screenshot({path:'output/date-'+i+'.png'})
 await sheet.evaluate(el=>el.remove())
 }
})
