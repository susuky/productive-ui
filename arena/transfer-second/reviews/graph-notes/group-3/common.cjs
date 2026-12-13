const B=require('./base.cjs'),{fs,path,root,spec,order,dot,nd,na,save,run,ctx,open,mobile,by,txt,snap,act}=B
const btn=(p,n)=>by(p,'button',n), note=p=>by(p,'textbox',/note/i), sleep=(p,t=330)=>p.waitForTimeout(t)
async function press(p,l){if(mobile(p))await l.tap();else{await l.focus();await l.press('Enter')}}
async function loadFile(p,a,f){let [fc]=await Promise.all([p.waitForEvent('filechooser'),press(p,btn(p,/^Open( file| DOT| workspace| project|$)/).first())]);await fc.setFiles(path.resolve(f));await sleep(p,620)}
async function selectNode(p,a,id){let l=btn(p,new RegExp(' · '+id+'(?: · |$)')).first();if(a=='Q33'&&await btn(p,/Review Design · review_design/).count()&&id==='review_design')l=btn(p,/Review Design · review_design/);await press(p,l);await sleep(p)}
async function editNote(p,a,t){let l=note(p);if(mobile(p))await l.tap();else await l.focus();await p.keyboard.press('Control+a');await p.keyboard.insertText(t);if(await btn(p,/^Save note/i).count()&&await btn(p,/^Save note/i).isEnabled())await press(p,btn(p,/^Save note/i));else if(!mobile(p))await p.keyboard.press('Tab');await sleep(p,580)}
module.exports={...B,btn,note,sleep,press,loadFile,selectNode,editNote}

