const {run,order,wait,path,base}=require('./common.cjs'),{hit,file,btns}=require('./controls.cjs')
const fixtureFile=path.join(base,'review-fixture.json'),ann=path.join(base,'original/announcement.md')
const has=async(c,name)=>await c.loc('button',name).count()>0
async function open(c){if(!await has(c,'Close versions'))await hit(c,/^Versions(?:\s|$)/)}
async function close(c){if(await has(c,'Close versions'))await hit(c,'Close versions')}
async function transfer(c,f=fixtureFile,s='received-first',yes=true){
 await open(c);await file(c,/^Import JSON/,f)
 await c.snap(s+'-confirm',80);await hit(c,yes?/^Replace/:/^Cancel/)
 await c.snap(s)
}
module.exports={has,open,close,transfer,fixtureFile,ann}

async function select(c,num,s='active'){
 await open(c)
 let cb=c.loc('combobox','Compare version')
 if(await cb.count()){
 await hit(c,cb);await c.p.keyboard.press(num===1?'End':'Home');await c.p.keyboard.press('Enter');await wait(240)
 let want=new RegExp('V'+num+'\\s*→')
 if(!want.test(await c.aria())){
 await c.snap(s+'-native-attempt');c.log('combobox locator assistance',{num})
 await cb.selectOption({label:(await cb.getByRole('option',{name:new RegExp('^V'+num+' ')}).innerText()).trim()})}
 }else await hit(c,new RegExp('^(?:#|V|Compare v)'+num+'\\s'))
 await c.snap(s)
}
module.exports.select=select
