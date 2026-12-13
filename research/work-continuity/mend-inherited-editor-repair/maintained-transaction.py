import datetime, json,os,pathlib,subprocess,time,sys
root=pathlib.Path(__file__).resolve().parent
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
start=time.monotonic()
dest=root/sys.argv[1];dest.mkdir(exist_ok=False)
cwd=root/'transaction'
info={'command':'node ../mend-test.mjs','cwd':'transaction','startedAt':now(),'browser':subprocess.check_output(['google-chrome','--version'],text=True).strip()}
def save():(dest/'command.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n')
save()
with (dest/'run.log').open('w') as f:
 rc=subprocess.run(['node','../mend-test.mjs'],cwd=cwd,env={**os.environ,'WORK_PRODUCTS_OUTPUT_DIR':str(dest)},stdout=f,stderr=subprocess.STDOUT).returncode
info.update({'exitCode':rc,'finishedAt':now(),'elapsedSeconds':round(time.monotonic()-start,2)});save()
print(info);print((dest/'run.log').read_text()[:1400]);sys.exit(rc)
