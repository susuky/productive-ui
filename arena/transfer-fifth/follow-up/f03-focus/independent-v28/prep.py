from pathlib import Path
t=Path('native.cjs').read_text().replace("'secure-'+w","'secure2-'+w")
t=t.replace("notes.push([kind,title,file]);","notes.push([kind,title,file]);let wid=x('search','--onlyvisible','--name','^'+title+'$').split('\\n').pop();x('windowfocus','--sync',wid);await delay(140);")
t=t.replace("x('key','ctrl+l');x('key','ctrl+a');x('type','--delay','1',file);x('key','Return');return true","x('key','ctrl+l');await delay(90);x('key','ctrl+a');x('type','--delay','4',file);await delay(170);try{execFileSync('import',['-window',wid,prefix+'/'+kind+'.png'])}catch{}x('key','Return');return true")
Path('native2.cjs').write_text(t)
