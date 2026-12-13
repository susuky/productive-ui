from pathlib import Path
import json
local=Path(__file__).parent
s=(local/'runner.cjs').read_text()
s=s.replace("pw=require('playwright')","pw=require(require.resolve('playwright',{paths:[__dirname,process.cwd(),path.resolve(process.argv[2]||path.join(__dirname,'../..'))]}))")
s=s.replace("const dir=__dirname, base=path.resolve(dir,'../..'),","const dir=path.resolve(process.argv[3]||path.join(__dirname,'replay-output')), base=path.resolve(process.argv[2]||path.join(__dirname,'../..')),")
s=s.replace("read=s=>fs.readFileSync(file(s),'utf8')","read=s=>fs.readFileSync(s.startsWith('../../')?path.resolve(base,s.slice(6)):file(s),'utf8')")
s=s.replace("f=path.resolve(base,'.'+u)","f=u.startsWith('/review/group-2/')?file(u.slice('/review/group-2/'.length)):path.resolve(base,'.'+u)")
s=s.replace("executablePath:'/usr/bin/google-chrome'","executablePath:process.env.CHROME||(fs.existsSync('/usr/bin/google-chrome')?'/usr/bin/google-chrome':undefined)")
s=s.replace("async function main(){","async function main(){\n fs.mkdirSync(dir,{recursive:true});")
s=s[:s.index(" const execute=async")]
s+="""
 try{
 for(let a of qs){await focus(a+'/index.html?',sizes[0],a);x.q=a;log(a);await show()}
 for(let a of qs){use(a);await snap(a+'/1440x900/initial');let b=p.getByRole('img').getByRole('button',{name:/review_design/});await b.press('Enter');await delay(350)}
 """
for name in ['visual','work','finish','normal','receive','confirm','retry','output','test','native','present','extras']:
 f=local/(name+'.js')
 if not f.exists(): continue
 s+='\n // '+name+'\n {\n'+f.read_text()+'\n }\n'
 if name=='visual':
  s+="""
 if(process.env.VISUAL_ONLY)return
 for(let a of qs){let s=all[a+'320x480'];await act(s,btn(s,'Share'));await delay(250);put(folder(s)+'/share.txt',await aria(s))}
 """
s+="\n const py="+json.dumps((local/'parse.py').read_text())+"\n"
s+="""
 fs.writeFileSync(file('parse.py'),py)
 require('child_process').execFileSync('python3',[file('parse.py'),dir,base],{stdio:'inherit'})
 }finally{await browser.close();serve.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})
"""
(local/'replay.cjs').write_text(s)

