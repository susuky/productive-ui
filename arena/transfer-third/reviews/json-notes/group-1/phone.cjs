const {run,make,changed}=require('./after.cjs')
run(async o=>{
const {p,id,base,size,b,doIt,wait,shot,key,text}=o,{receive,dump,download,focus,record,notes,note,jump,cell,select,ui,mode}=make(o)
let position=async (name,v)=>{let native=p.getByRole('row',{name:new RegExp('^copies\\s*:\\s*'+v+'$')});let d={rows:await native.count(),exact:await native.allInnerTexts(),bounds:await native.first().boundingBox({timeout:500}).catch(()=>null),note:await notes.count()?await notes.first().boundingBox():null};record(name,d);console.log(base,name,d.bounds?.y,d.note?.y)}
await receive(id+'/1440x900-work-desktop.json')
await position('received-native',7)
await jump('east');await dump('phone-east');await position('east-native',1)
await jump('west');await dump('phone-west');await position('west-native',7)
await select(7);await key('Control+a');await p.keyboard.insertText('8');await note('西區已取一本');await wait(380);await dump('phone-edit');await position('updated-native',8)
await download('work','work-phone')
if(![2,4].includes(size))return
let tap=async(l,label)=>{try{await l.tap({timeout:1050});await wait(350);record(label,'touch');await dump(label)}catch(e){console.log(base,label,e.message.slice(0,600));record(label,e.message.slice(0,800));await shot(label+'-blocked')}}
await tap(b(/復原|Undo/),'phone-undo')
await tap(b(/重做|Redo/),'phone-redo')
if(!await p.getByRole('textbox',{name:/搜尋/}).count())await doIt(b('搜尋'))
let search=p.getByRole('textbox',{name:/搜尋/});await focus(search);await p.keyboard.insertText('夜班手記');await wait(550);await key('Enter');await wait(450);await dump('phone-search-1');await key('Enter');await wait(450);await dump('phone-search-2')
})
