
await page.getByRole('button',{name:'設定',exact:true}).click();
const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.getByRole('button',{name:'匯入檔案',exact:true}).click()]);
await chooser.setFiles(path.join(state.ev,'downloads/task-one-synced-native.zip'));
await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor({timeout:60000});
await sleep(1200);
await shot('049-first-native-restore-populated');
await page.keyboard.press('Control+k');
await page.getByRole('combobox',{name:'搜尋與指令'}).fill(state.taskOneTitle);
await sleep(500);
await page.keyboard.press('Enter');
await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
const content=await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
const exported=await state.exportNative('restore-one-before-task-two-native.zip');
const v=JSON.parse(proc.execFileSync('python',['-c',"import zipfile,json,sys\nz=zipfile.ZipFile(sys.argv[1]);print(z.read('workspace.json').decode())",exported.path],{encoding:'utf8'}));
state.restoreOneValues=v;
const result={contentEqualsOffline:content===state.offlineExpected,title:await page.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),counts:Object.fromEntries(['notes','versions','attachments','notebooks','links','captureDrafts'].map(k=>[k,v[k].length])),exported,openNoteHelper:state.openNote.toString(),exportHelper:state.exportNative.toString()};
fs.writeFileSync(path.join(state.ev,'restore-one-result.json'),JSON.stringify(result,null,2));
return result;
