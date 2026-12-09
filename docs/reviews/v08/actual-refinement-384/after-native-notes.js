
const p=R.main.page;await p.setViewportSize({width:1440,height:900});await p.getByRole('button',{name:'Workout notes',exact:true}).click();
const note=p.locator('.session-edit-form textarea[name=note]');await note.waitFor();const before=await note.inputValue();
if(before!==R.benchmarkNote)throw Error('Full input Notes differ from before');
await note.evaluate(el=>{const writes={value:[],defaultValue:[]},descriptors={},events=[];
for(const key of ['value','defaultValue']){const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,key);descriptors[key]=d;Object.defineProperty(HTMLTextAreaElement.prototype,key,{...d,set:function(v){if(this===el)writes[key].push(v);return d.set.call(this,v)}});}
const listener=e=>events.push({type:e.type,inputType:e.inputType,data:e.data,value:el.value,start:el.selectionStart,end:el.selectionEnd});el.addEventListener('input',listener);el.addEventListener('beforeinput',listener);
window.__noteProbe={writes,events,restore:()=>{for(const key of Object.keys(descriptors))Object.defineProperty(HTMLTextAreaElement.prototype,key,descriptors[key]);el.removeEventListener('input',listener);el.removeEventListener('beforeinput',listener)}};});
await note.focus();await p.keyboard.press('Control+End');await p.keyboard.type(R.addition,{delay:35});const typed=await note.inputValue();
await p.keyboard.press('Control+z');const undone=await note.inputValue();await p.keyboard.press('Control+Shift+z');const redone=await note.inputValue();await p.keyboard.press('Control+z');const final=await note.inputValue();
const probe=await p.evaluate(()=>{const v=window.__noteProbe;v.restore();return {writes:v.writes,events:v.events}});
const result={before,addition:R.addition,typed,undone,redone,final,typedExact:typed===before+R.addition,undoWholeSentence:undone===before,redoExact:redone===typed,baselineRestored:final===before,probe};
await R.json('after-notes-native-typing',result);await R.snap('14-after-notes-native-typing');
const control=await R.main.context.newPage();await control.setContent('<textarea aria-label="Native control"></textarea>');const ta=control.getByRole('textbox');await ta.fill(before);await ta.focus();await control.keyboard.press('Control+End');
await control.keyboard.type(R.addition,{delay:35});const controlTyped=await ta.inputValue();await control.keyboard.press('Control+z');const controlUndone=await ta.inputValue();await control.keyboard.press('Control+Shift+z');const controlRedone=await ta.inputValue();
await R.json('after-native-textarea-control',{before,addition:R.addition,typed:controlTyped,undone:controlUndone,redone:controlRedone,undoWholeSentence:controlUndone===before,redoExact:controlRedone===controlTyped});await control.close();
if(!result.undoWholeSentence||!result.redoExact||!result.baselineRestored)throw Error('Native Notes grouping still differs');
return {length:before.length,addition:R.addition.length,undoWholeSentence:result.undoWholeSentence,redoExact:result.redoExact,valueWrites:probe.writes.value.length,defaultWrites:probe.writes.defaultValue.length,controlUndo:controlUndone===before};
