const {suite,by}=require('./h.cjs')
suite('ty',{
async existing(d){
 let {choose,state,tap,type,key,ime,insert,undo,redo,ok,save}=d
 await choose('Cove.svg');await tap('#tool_text');await tap('#svgcontent #ferry');await type('Mint');const q=await state('rapid')
 const idx=q.cursor[1],goal=q.cursor[0].slice(0,idx-4)+'Mint'+q.cursor[0].slice(idx);ok('immediate',q.cursor[0]===goal&&by(q,'ferry').text===goal&&goal.replace('Mint','')==='Bay 7',q.cursor)
 await key('ArrowLeft');await key('ArrowLeft');await type('9');const c=await state('cursor');ok('caret Insert',by(c,'ferry').text.includes('Mi9nt'),c.cursor)
 await key('End');await ime('ㄍ');await ime('ㄍㄤ');await state('preedit');await insert('港');let i=await state('committed')
 await ime('ㄕ');await ime('ㄕㄡˇ');await ime('');let z=await state('cancel')
 await ime('ㄓ');await ime('ㄓㄢˋ');await insert('站');await ime('ㄎ');await ime('ㄎㄡˇ');await insert('口');let seq=await state('continuous')
 ok('ime commit',by(i,'ferry').text===by(c,'ferry').text+'港',i.cursor)
 ok('ime cancel',by(z,'ferry').text===by(i,'ferry').text&&i.undo===z.undo,z.cursor)
 ok('ime sequence',by(seq,'ferry').text===by(c,'ferry').text+'港站口',seq.cursor)
 let u=await undo('undo');let r=await redo('redo');ok('ime Undo',by(u,'ferry')?.text===by(c,'ferry').text+'港站',by(u,'ferry')?.text);ok('ime Redo',by(r,'ferry')?.text===by(seq,'ferry').text,by(r,'ferry')?.text)
 await save('ime',true)
},
async create(d){
 let {choose,state,tap,type,key,ime,insert,undo,redo,ok,save,at,fresh}=d
 await choose('Cove.svg');await tap('#tool_text');await at(111,111);await type('Teal8');let q=await state('new-fast');let id=q.selection[0]
 ok('new fast',by(q,id)?.text==='Teal8',q.cursor);await key('ArrowLeft');await type('X');let left=await state('new-caret')
 await ime('ㄧ');await ime('ㄧㄢˊ');await insert('鹽');await ime('ㄅ');await ime('');await ime('ㄕ');await insert('市');let c=await state('new-ime')
 ok('insert/compose',by(c,id)?.text==='TealX鹽市8',c.cursor)
 let u=await undo('new-undo');let r=await redo('new-redo');ok('new Undo/Redo',by(u,id)?.text==='TealX鹽8'&&by(r,id)?.text==='TealX鹽市8',[by(u,id)?.text,by(r,id)?.text])
 let saved=await save('new',true);await fresh();await choose(saved,id);await tap('#tool_text');await tap('#svgcontent #'+id);await key('End');await type('!');let t=await state('new-continued');ok('new reopen',by(t,id)?.text==='TealX鹽市8!',by(t,id)?.text)
},
async imeOnly(d){
 await d.choose('Cove.svg');await d.tap('#tool_text');await d.at(114,118);await d.ime('ㄔ');await d.ime('ㄔㄨㄢˊ');await d.insert('船');await d.ime('ㄊ');await d.ime('ㄊㄡˊ');await d.insert('頭');let s=await d.state('new-first-ime')
 d.ok('fresh IME',by(s,s.selection[0])?.text==='船頭',s.cursor)
 await d.undo('undo');await d.redo('redo')
}
})
