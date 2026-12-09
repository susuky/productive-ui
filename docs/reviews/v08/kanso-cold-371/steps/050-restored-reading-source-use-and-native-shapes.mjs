
const originals = state.input.notes.filter(n=>n.title.includes('閱讀'));
const readings=[];
for(const n of originals){await state.openNote(n.id);const text=await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();readings.push({id:n.id,title:n.title,text});}
fs.writeFileSync(path.join(state.ev,'task-two-source-readings.json'),JSON.stringify(readings,null,2));
const shapes=JSON.parse(proc.execFileSync('python',['-c',"import zipfile,json,sys\nz=zipfile.ZipFile(sys.argv[1]);v=json.loads(z.read('workspace.json')); print(json.dumps({'zipNames':z.namelist(),'noteKeys':list(v['notes'][0]),'version':v['versions'][0],'attachment':v['attachments'][0],'captureDraft':v['captureDrafts'][0],'notebooks':v['notebooks']},ensure_ascii=False))",path.join(state.ev,'downloads/restore-one-before-task-two-native.zip')],{encoding:'utf8'}));
return {readings,shapes};
