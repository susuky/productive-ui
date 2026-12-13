const {run,order,wait,path,base}=require('./common.cjs'),{hit,file,btns}=require('./controls-probe.cjs')
const fixtureFile=path.join(base,'review-fixture.json'),ann=path.join(base,'original/announcement.md')
const has=async(c,name)=>await c.loc('button',name).count()>0
async function open(c){if(!await has(c,'Close versions'))await hit(c,'Versions')}
async function close(c){if(await has(c,'Close versions'))await hit(c,'Close versions')}
async function transfer(c,f=fixtureFile,s='received-first',yes=true){
 await open(c);await file(c,/^Import JSON/,f)
 await c.snap(s+'-confirm',80);await hit(c,yes?/^Replace/:/^Cancel/)
 await c.snap(s)
}
module.exports={has,open,close,transfer,fixtureFile,ann}
