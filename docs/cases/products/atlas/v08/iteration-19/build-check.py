import pathlib,subprocess,sys,json,datetime
product=sys.argv[1];attempt=sys.argv[2]
root=pathlib.Path('/home/nvidia/ping')
repo=root/('training-atlas' if product=='atlas' else 'kanso')
iteration='19' if product=='atlas' else '18'
E=root/'productive-ui/evidence/v08'/(product+'-iteration-'+iteration)
out='/tmp/'+product+'-v08/dist-iteration'+iteration+'-'+attempt
commands=([['npx','tsc','--noEmit']] if product=='atlas' else [])+[['npm','run','build','--','--outDir',out]]
results=[]
for i,cmd in enumerate(commands):
 p=subprocess.run(cmd,cwd=repo,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 log=E/(attempt+('-typecheck.txt' if i==0 and product=='atlas' else '-build.txt'));log.write_text(p.stdout)
 results.append({'command':cmd,'exit':p.returncode,'log':str(log)})
 if p.returncode: print(p.stdout[-14000:]);break
record={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'product':product,'output':out,'checks':results}
(E/(attempt+'-build.json')).write_text(json.dumps(record,indent=2)+'\n')
print(json.dumps(record))
sys.exit(results[-1]['exit'])
