
const stopProof=JSON.parse(fs.readFileSync(path.join(state.ev,'restore-two-before-start-stop-proof.json'),'utf8'));
const priorLive=stopProof.browserStop.live;
const priorObservation=priorLive.length?proc.spawnSync('ps',['-p',priorLive.map(x=>typeof x==='number'?x:x.pid).join(','),'-o','pid=,ppid=,stat=,args='],{encoding:'utf8'}):{stdout:'',status:0};
fs.writeFileSync(path.join(state.ev,'restore-one-browser-delayed-drain.json'),JSON.stringify({priorLive,at:new Date().toISOString(),observation:{stdout:priorObservation.stdout,status:priorObservation.status}},null,2));
await page.getByRole('button',{name:'設定',exact:true}).click();
const [chooser]=await Promise.all([page.waitForEvent('filechooser'),page.getByRole('button',{name:'匯入檔案',exact:true}).click()]);
await chooser.setFiles(path.join(state.ev,'downloads/task-two-complete-native.zip'));
await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor({timeout:60000});
await sleep(1200);
await shot('054-second-empty-native-restore-populated');
const restored=[];
for(const [title,expected] of [[state.taskOneTitle,state.offlineExpected],[state.taskTwoTitle,state.taskTwoComplete]]){
 await page.keyboard.press('Control+k');await page.getByRole('combobox',{name:'搜尋與指令'}).fill(title);await sleep(500);await page.keyboard.press('Enter');await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();await sleep(150);
 restored.push({title,actualTitle:await page.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),text:await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText(),expected});
}
const exported=await state.exportNative('final-native-output.zip');
const values=JSON.parse(proc.execFileSync('python',['-c',"import zipfile,sys\nprint(zipfile.ZipFile(sys.argv[1]).read('workspace.json').decode())",exported.path],{encoding:'utf8'}));
state.finalValues=values;
const result={priorLive,priorObservation:{stdout:priorObservation.stdout,status:priorObservation.status},restored:restored.map(x=>({...x,exact:x.text===x.expected})),exported,counts:Object.fromEntries(['notes','versions','attachments','notebooks','links','captureDrafts'].map(k=>[k,values[k].length]))};
fs.writeFileSync(path.join(state.ev,'restore-two-result.json'),JSON.stringify(result,null,2));
return {...result,restored:result.restored.map(({title,actualTitle,exact})=>({title,actualTitle,exact}))};
